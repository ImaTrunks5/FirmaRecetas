import { Response } from 'express';
import { sequelize } from '../config/database';
import { CustomRequest } from '../middleware/auth.middleware';
import { Medicamentos, Recetas, Despacho, Llaves, Inventario, Ticket } from '../models';
import { Firmar, generarJSON, generarQRticket } from '../utils/firmaDigital.util';
import { descifrarLlavePrivada } from '../utils/llaves.util';
import { Op } from 'sequelize';

export class DespachoMedicamentos {
  async registrarDespacho(req: CustomRequest, res: Response) {
    if (!req.userData) {
      return res.status(401).json({ message: 'Error de autenticación. Datos de usuario faltantes.' });
    }

    const id_farmacia = req.userData.entidad;
    const id_usuario = req.userData.id;

    const rawBody = req.body as any;

    const id_receta_raw = rawBody.id_receta;
    const medicamentos_raw = rawBody.medicamentos;
    const password_firma = rawBody.password_firma as string;

    const id_receta = Number(id_receta_raw);

    if (!id_receta || Number.isNaN(id_receta)) {
      console.error('id_receta inválido:', id_receta_raw);
      return res.status(400).json({ message: 'id_receta inválido.' });
    }

    if (!Array.isArray(medicamentos_raw) || medicamentos_raw.length === 0 || !password_firma) {
      console.error('Datos faltantes: medicamentos_raw o password_firma:', {
        medicamentos_raw,
        password_firma
      });
      return res.status(400).json({ message: 'Falta algún dato obligatorio.' });
    }

    const medicamentos: Array<{ id_medicamento: number; cantidad: number }> =
      medicamentos_raw.map((m: any) => ({
        id_medicamento: Number(m.id_medicamento),
        cantidad: Number(m.cantidad),
      }));

    for (const m of medicamentos) {
      if (!m.id_medicamento || Number.isNaN(m.id_medicamento)) {
        console.error('id_medicamento inválido en el payload:', m);
        return res.status(400).json({ message: `id_medicamento inválido en el payload.` });
      }
      if (!m.cantidad || Number.isNaN(m.cantidad)) {
        console.error('Cantidad inválida en el payload:', m);
        return res.status(400).json({ message: `Cantidad inválida para el medicamento ${m.id_medicamento}.` });
      }
    }

    try {
      const recetaDB = await Recetas.findByPk(id_receta, { attributes: ['estado', 'fecha_expedicion'] }) as any;

      if (!recetaDB) {
        return res.status(404).json({ message: 'Receta no encontrada.' });
      }

      if (recetaDB.estado !== 'VI') {
        console.warn(`Receta no vigente. Estado actual: ${recetaDB.estado}`);
        return res.status(403).json({ message: `La receta no está vigente (Estado: ${recetaDB.estado}).` });
      }

      const medicamentos_receta = await Medicamentos.findAll({
        where: { id_receta },
        attributes: ['id_medicamento', 'id_producto', 'cantidad', 'estatus']
      });

      if (medicamentos_receta.length === 0) {
        return res.status(404).json({ message: 'No se encontraron medicamentos para esta receta.' });
      }

      const mapaProducto = new Map<number, number>();
      medicamentos_receta.forEach(m => {
        const idMed = m.get('id_medicamento') as number;
        const idProd = m.get('id_producto') as number;
        mapaProducto.set(idMed, idProd);
      });      

      const idsMedicamentos = medicamentos_receta.map(m => m.get('id_medicamento') as number);
      
      const despachosPrevios = await Despacho.findAll({
        attributes: [
          'id_medicamento',
          [sequelize.fn('SUM', sequelize.col('cantidad')), 'cantidadDespachada']
        ],
        where: { id_medicamento: { [Op.in]: idsMedicamentos } },
        group: ['id_medicamento'],
        raw: true
      }) as unknown as { id_medicamento: number; cantidadDespachada: string }[];

      const despachosMap = new Map<number, number>(
        despachosPrevios.map(d => [d.id_medicamento, Number(d.cantidadDespachada || 0)])
      );

      const medicamentosRecetadosMap = medicamentos_receta.reduce(
        (map, item) => {
          const plain = item.get({ plain: true }) as any;
          map.set(plain.id_medicamento, plain);
          return map;
        },
        new Map<number, { id_medicamento: number; id_producto: number; cantidad: number; estatus: string }>()
      );

      const medicamentosAProcesar: { id_medicamento: number; cantidad: number; nuevoEstatus: string }[] = [];

      for (const itemDespachar of medicamentos) {
        const id = itemDespachar.id_medicamento;
        const cantidadDespachar = itemDespachar.cantidad;

        const medicamentoRecetado = medicamentosRecetadosMap.get(id);

        if (!medicamentoRecetado) {
          console.error(`[Error] El medicamento ID ${id} no está en la receta.`);
          return res.status(400).json({ message: `El medicamento ID ${id} no está en la receta.` });
        }

        if (medicamentoRecetado.estatus === 'S') {
          console.warn(`[Warn] El medicamento ID ${id} ya fue surtido en su totalidad.`);
          return res.status(403).json({ message: `El medicamento ID ${id} ya fue surtido en su totalidad.` });
        }

        const totalRecetado = medicamentoRecetado.cantidad;
        const totalDespachadoPrevio = despachosMap.get(id) || 0;
        const cantidadDisponible = totalRecetado - totalDespachadoPrevio;

        if (cantidadDespachar <= 0) {
          console.error(`[Error] Cantidad no positiva para ID ${id}`);
          return res.status(400).json({ message: `Cantidad positiva requerida para el ID ${id}.` });
        }
        if (cantidadDespachar > cantidadDisponible) {
          console.error(`[Error] Cantidad solicitada excede la disponible para ID ${id}`);
          return res.status(400).json({
            message: `Cantidad solicitada (${cantidadDespachar}) excede la disponible (${cantidadDisponible}) para el ID ${id}.`
          });
        }

        const cantidadFinalDespachada = totalDespachadoPrevio + cantidadDespachar;
        let nuevoEstatus: string;

        if (cantidadFinalDespachada === totalRecetado) {
          nuevoEstatus = 'S';
        } else {
          nuevoEstatus = 'SP';
        }

        medicamentosAProcesar.push({
          id_medicamento: id,
          cantidad: cantidadDespachar,
          nuevoEstatus
        });
      }

      const tx = await sequelize.transaction();
      try {
        const llaveFarmacia = await Llaves.findOne({ where: { id_usuario }, transaction: tx });
        
        if (!llaveFarmacia) {
          await tx.rollback();
          return res.status(404).json({ message: 'Llaves de la farmacia no encontradas.' });
        }

        const llavePrivadaPEM = await descifrarLlavePrivada(password_firma, llaveFarmacia);

        const fecha_despacho = new Date();
        fecha_despacho.setMilliseconds(0);
        const fecha_despacho_iso = fecha_despacho.toISOString();
        const folio = crypto.randomUUID();

        const datosAFirmar = {
          folio: folio,
          id_receta,
          id_farmacia,
          fecha_despacho: fecha_despacho_iso,
          medicamentos_despachados: medicamentosAProcesar
            .map(m => ({
              id_medicamento: m.id_medicamento,
              cantidad: m.cantidad
            }))
            .sort((a, b) => a.id_medicamento - b.id_medicamento)
        };

        const datosJSON = generarJSON(datosAFirmar);
        const firma_digital_farmacia = Firmar(llavePrivadaPEM, datosJSON);

        const ticket = await Ticket.create(
          {
            folio: folio,
            id_farmacia,
            fecha: fecha_despacho,
            firma_digital: firma_digital_farmacia
          },
          { transaction: tx }
        );

        const despachosInsert = medicamentosAProcesar.map(m => ({
          id_ticket: ticket.get('id_ticket') as number,
          id_medicamento: m.id_medicamento,
          cantidad: m.cantidad
        }));

        await Despacho.bulkCreate(despachosInsert, { transaction: tx });

        const actualizacionesInventario = medicamentosAProcesar.map(m => {
          const idProductoReal = mapaProducto.get(m.id_medicamento);

          if (!idProductoReal) {
            throw new Error(`Inconsistencia: No se encontró id_producto para medicamento ${m.id_medicamento}`);
          }

          return Inventario.decrement('stock', {
            by: m.cantidad,
            where: {
              id_farmacia,
              id_producto: idProductoReal
            },
            transaction: tx
          });
        });
        await Promise.all(actualizacionesInventario);

        const actualizacionesMedicamentos = medicamentosAProcesar.map(m => {
          return Medicamentos.update(
            { estatus: m.nuevoEstatus as any },
            { where: { id_medicamento: m.id_medicamento, id_receta }, transaction: tx }
          );
        });
        await Promise.all(actualizacionesMedicamentos);

        const todosLosIds = medicamentos_receta.map(m => m.get('id_medicamento') as number);
        const estadosFinales = new Map<number, string>();

        medicamentos_receta.forEach(m =>
          estadosFinales.set(m.get('id_medicamento') as number, m.get('estatus') as string)
        );
        medicamentosAProcesar.forEach(p => estadosFinales.set(p.id_medicamento, p.nuevoEstatus));

        const sigueVigente = todosLosIds.some(id => estadosFinales.get(id) !== 'S');
        const estadoRecetaFinal = sigueVigente ? 'VI' : 'S';

        await Recetas.update(
          { estado: estadoRecetaFinal as any },
          { where: { id_receta }, transaction: tx }
        );

        await tx.commit();

        const codigoQR = await generarQRticket(ticket.get('id_ticket'));

        return res.status(200).json({
          message: 'Despacho registrado, inventario actualizado y firma exitosa.',
          estado_receta: estadoRecetaFinal,
          firma_farmacia: firma_digital_farmacia,
          qr: codigoQR
        });
      } catch (error: any) {
        await tx.rollback();
        console.error('Error al registrar el despacho (Transacción):', error);

        if (error.message && error.message.includes('Contraseña incorrecta')) {
          return res.status(401).json({ message: 'Contraseña de firma incorrecta.' });
        }

        return res.status(500).json({ message: 'Error interno al registrar el despacho.' });
      }
    } catch (error: any) {
      console.error('Error de consulta inicial o lógica:', error);
      return res.status(500).json({ message: 'Error al iniciar el proceso de despacho.' });
    }
  }
}

export default new DespachoMedicamentos();
