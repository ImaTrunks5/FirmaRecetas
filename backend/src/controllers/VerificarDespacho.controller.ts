import { Request, Response } from 'express';
import { Ticket, Despacho, Medicamentos, Farmacia, Usuario, Llaves, Catalogo, Recetas } from '../models';
import { generarJSON, Verificar } from '../utils/firmaDigital.util';

export class VerificarDespacho {
  async verificar(req: Request, res: Response) {
    const folio = (req.query.folio || req.params.folio) as string;

    if (!folio) {
      return res.status(400).json({ valido: false, message: 'Falta el folio del ticket.' });
    }

    try {
      const ticketDB = await Ticket.findOne({
        where: { folio },
        include: [
          {
            model: Farmacia,
            attributes: ['id_farmacia', 'razon_social', 'rfc', 'telefono', 'nombre_responsable_sanitario'],
            include: [
              {
                model: Usuario,
                as: 'usuario',
                attributes: ['id_usuario'],
                include: [
                  {
                    model: Llaves,
                    as: 'llave',
                    attributes: ['llave_publica']
                  }
                ]
              }
            ]
          },
          {
            model: Despacho,
            include: [
              {
                model: Medicamentos,
                attributes: ['id_medicamento', 'id_receta'],
                include: [
                  {
                    model: Catalogo,
                    as: 'detalle_producto',
                    attributes: ['nombre_medicamento', 'forma_farmaceutica', 'concentracion', 'presentacion']
                  },
                  {
                    model: Recetas,
                    attributes: ['folio']
                  }
                ]
              }
            ]
          }
        ]
      });

      if (!ticketDB) {
        return res.status(404).json({ valido: false, message: 'Ticket no encontrado.' });
      }

      const ticket = ticketDB.get({ plain: true }) as any;
      const farmacia = ticket.Farmacium;
      const listaDespachos = ticket.Despachos as any[];

      if (!farmacia) {
        return res.status(404).json({
          valido: false,
          message: 'No se encontró la farmacia asociada al ticket.'
        });
      }

      const usuarioFarmacia = farmacia.usuario; 
      const datosLlave = usuarioFarmacia?.llave;

      if (!datosLlave || !datosLlave.llave_publica) {
        return res.status(404).json({
          valido: false,
          message: 'La farmacia emisora no tiene una llave pública activa.'
        });
      }

      if (!listaDespachos || listaDespachos.length === 0) {
        return res.status(400).json({
          valido: false,
          message: 'El ticket no contiene medicamentos.'
        });
      }

      const fechaObj = new Date(ticket.fecha);
      const fecha_despacho_iso = fechaObj.toISOString();

      const primerDespacho = listaDespachos[0];
      const id_receta = primerDespacho?.Medicamento?.id_receta;

      if (!id_receta) {
        return res.status(400).json({
          valido: false,
          message: 'No se pudo determinar la receta asociada al ticket.'
        });
      }

      const medicamentos_despachados_firma = listaDespachos
        .map((d: any) => ({
          id_medicamento: Number(d.Medicamento.id_medicamento),
          cantidad: Number(d.cantidad)
        }))
        .sort((a, b) => a.id_medicamento - b.id_medicamento);

      const datosAVerificar = {
        folio: ticket.folio,
        id_receta,
        id_farmacia: ticket.id_farmacia,
        fecha_despacho: fecha_despacho_iso,
        medicamentos_despachados: medicamentos_despachados_firma
      };

      const datosJSON = generarJSON(datosAVerificar);
      const llavePublicaPEM = datosLlave.llave_publica;
      const firma_digital = ticket.firma_digital;

      const esValido = Verificar(llavePublicaPEM, datosJSON, firma_digital);

      if (esValido) {
        const productos_visuales = listaDespachos.map((d: any) => ({
          cantidad_entregada: d.cantidad,
          nombre: d.Medicamento.detalle_producto?.nombre_medicamento,
          forma: d.Medicamento.detalle_producto?.forma_farmaceutica,
          concentracion: d.Medicamento.detalle_producto?.concentracion,
          presentacion: d.Medicamento.detalle_producto?.presentacion
        }));

        const recetaFolio =
          primerDespacho?.Medicamento?.Receta?.folio ||
          'N/A';

        return res.status(200).json({
          valido: true,
          mensaje: 'Ticket auténtico. Firma digital válida.',
          ticket: {
            folio_ticket: ticket.folio,
            fecha_emision: ticket.fecha,
            farmacia: {
              razon_social: farmacia.razon_social,
              responsable: farmacia.nombre_responsable_sanitario,
              rfc: farmacia.rfc,
              telefono: farmacia.telefono
            },
            receta_origen: { folio: recetaFolio },
            productos: productos_visuales
          }
        });
      } else {
        return res.status(401).json({
          valido: false,
          message: 'ALERTA: La firma digital no coincide. El ticket podría ser falso o haber sido alterado.'
        });
      }
    } catch (err) {
      console.error('Error al verificar ticket:', err);
      return res.status(500).json({ message: 'Error interno del servidor.', valido: false });
    }
  }
}

export default new VerificarDespacho();
