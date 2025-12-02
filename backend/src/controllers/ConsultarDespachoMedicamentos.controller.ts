import { Response } from 'express';
import { CustomRequest } from '../middleware/auth.middleware';
import { Despacho, Inventario, Medicamentos, Recetas } from '../models';
import { sequelize } from '../config/database';
import { Op } from 'sequelize';

type EstadoReceta = 'VI' | 'VE' | 'S';

export class VerificarDisponibilidad {
  async consultar(req: CustomRequest, res: Response) {
    if (!req.userData) {
      return res.status(401).json({ message: 'Error de autenticación.' });
    }

    const id_farmacia = req.userData.entidad;

    const { id_receta, medicamentos } = req.body as {
      id_receta: number;
      medicamentos: Array<{ id_medicamento: number }>;
    };

    if (!id_receta || !medicamentos || medicamentos.length === 0) {
      return res
        .status(400)
        .json({ message: 'Falta información de la receta o de los medicamentos.' });
    }

    try {
      const receta = (await Recetas.findByPk(id_receta, {
        attributes: ['estado', 'fecha_expedicion'],
        raw: true,
      })) as unknown as { estado: 'VI' | 'VE' | 'S'; fecha_expedicion: Date } | null;

      if (!receta) {
        return res.status(404).json({ message: 'Receta no encontrada.' });
      }

      const { estado, fecha_expedicion } = receta;

      if (estado === 'S') {
        return res.status(403).json({ message: 'La receta ya fue surtida en su totalidad.' });
      }

      if (estado === 'VE') {
        return res
          .status(403)
          .json({ message: 'La receta está vencida y no puede ser despachada.' });
      }

      if (estado === 'VI') {
        const fechaExp = new Date(fecha_expedicion);
        fechaExp.setHours(0, 0, 0, 0);

        const fechaLimite = new Date(fechaExp);
        fechaLimite.setDate(fechaLimite.getDate() + 30);
        fechaLimite.setHours(0, 0, 0, 0);

        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);

        if (hoy > fechaLimite) {
          await Recetas.update({ estado: 'VE' as EstadoReceta }, { where: { id_receta } });

          return res.status(403).json({
            message:
              'La receta ha vencido (más de 30 días desde su expedición) y no puede ser despachada.',
          });
        }
      }

      const idsMedicamentosSolicitados = medicamentos.map((m) => m.id_medicamento);

      const infoMedicamentos = (await Medicamentos.findAll({
        attributes: ['id_medicamento', 'id_producto', 'cantidad'],
        where: {
          id_receta,
          id_medicamento: { [Op.in]: idsMedicamentosSolicitados },
        },
        raw: true,
      })) as unknown as Array<{ id_medicamento: number; id_producto: number; cantidad: number }>;

      if (infoMedicamentos.length === 0) {
        return res
          .status(404)
          .json({ message: 'No se encontraron los medicamentos especificados para esta receta.' });
      }

      const mapMedToProd = infoMedicamentos.reduce(
        (acc, item) => {
          acc[item.id_medicamento] = item.id_producto;
          return acc;
        },
        {} as Record<number, number>,
      );

      const mapCantidadPrescrita = infoMedicamentos.reduce(
        (acc, item) => {
          acc[item.id_medicamento] = item.cantidad;
          return acc;
        },
        {} as Record<number, number>,
      );

      const idsProductos = infoMedicamentos.map((m) => m.id_producto);

      const despachosBD = (await Despacho.findAll({
        attributes: [
          'id_medicamento',
          [sequelize.fn('SUM', sequelize.col('cantidad')), 'cantidadTotalDespachada'],
        ],
        where: {
          id_medicamento: { [Op.in]: idsMedicamentosSolicitados },
        },
        group: ['id_medicamento'],
        raw: true,
      })) as unknown as Array<{ id_medicamento: number; cantidadTotalDespachada: string }>;

      const mapDespachos = despachosBD.reduce(
        (acc, item) => {
          acc[item.id_medicamento] = Number(item.cantidadTotalDespachada);
          return acc;
        },
        {} as Record<number, number>,
      );

      const inventarioBD = (await Inventario.findAll({
        attributes: ['id_producto', 'stock'],
        where: {
          id_farmacia,
          id_producto: { [Op.in]: idsProductos },
        },
        raw: true,
      })) as unknown as Array<{ id_producto: number; stock: number }>;

      const mapInventario = inventarioBD.reduce(
        (acc, item) => {
          acc[item.id_producto] = item.stock;
          return acc;
        },
        {} as Record<number, number>,
      );

      const resultadosFinales = idsMedicamentosSolicitados.map((idMed) => {
        const idProd = mapMedToProd[idMed];
        const cantidadPrescrita = mapCantidadPrescrita[idMed] || 0;
        const despachado = mapDespachos[idMed] || 0;
        const stock = idProd ? mapInventario[idProd] || 0 : 0;

        const cantidadPendiente = cantidadPrescrita - despachado;
        const cantidadMaximaDespachar = Math.min(cantidadPendiente, stock);

        return {
          id_medicamento: idMed,
          id_producto: idProd || null,
          cantidad_prescrita: cantidadPrescrita,
          cantidad_despachada: despachado,
          cantidad_pendiente: cantidadPendiente > 0 ? cantidadPendiente : 0,
          stock_disponible: stock,
          cantidad_a_despachar: cantidadMaximaDespachar > 0 ? cantidadMaximaDespachar : 0,
          puede_despachar: cantidadMaximaDespachar > 0,
          estado:
            despachado >= cantidadPrescrita
              ? 'Surtido'
              : stock >= cantidadPendiente
                ? 'Disponible'
                : stock > 0
                  ? 'Parcial'
                  : 'Agotado',
        };
      });

      return res.status(200).json({
        message: 'Verificación de disponibilidad completada.',
        resultados: resultadosFinales,
      });
    } catch (error) {
      console.error('Error al verificar disponibilidad:', error);
      return res.status(500).json({ message: 'Error interno del servidor.' });
    }
  }
}

export default new VerificarDisponibilidad();
