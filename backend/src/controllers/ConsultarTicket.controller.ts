import { Response } from 'express';
import { CustomRequest } from '../middleware/auth.middleware';
import { Ticket, Despacho, Medicamentos, Catalogo } from '../models';

interface DetalleProductoPlano {
  nombre_medicamento: string;
  forma_farmaceutica: string;
  concentracion: string;
  presentacion: string;
}

interface MedicamentoTicketPlano {
  id_despacho: number;
  id_medicamento: number;
  cantidad: number;
  Medicamento: {
    id_medicamento: number;
    id_producto: number;
    id_receta: number;
    detalle_producto: DetalleProductoPlano;
  };
}

interface TicketPlano {
  id_ticket: number;
  folio: string;
  id_farmacia: number;
  fecha: Date;
  firma_digital: string;
  Despachos: MedicamentoTicketPlano[];
}

export class ConsultarTicket {
  async consultar(req: CustomRequest, res: Response) {
    if (!req.userData) {
      return res
        .status(401)
        .json({ message: 'Error de autenticación. Datos de usuario faltantes.' });
    }

    const { rol, entidad } = req.userData;
    const { folio } = req.params as { folio?: string };

    if (!folio) {
      return res.status(400).json({ message: 'Debes proporcionar un folio de ticket.' });
    }

    // Solo la farmacia puede consultar tickets
    if (rol !== 'F') {
      return res.status(403).json({
        message: 'Solo usuarios con rol Farmacia pueden consultar tickets.',
      });
    }

    try {
      const ticketDB = await Ticket.findOne({
        where: {
          folio,
          id_farmacia: entidad, // aseguramos que sea la farmacia dueña del ticket
        },
        attributes: ['id_ticket', 'folio', 'id_farmacia', 'fecha', 'firma_digital'],
        include: [
          {
            model: Despacho,
            attributes: ['id_despacho', 'id_medicamento', 'cantidad'],
            include: [
              {
                model: Medicamentos,
                attributes: ['id_medicamento', 'id_producto', 'id_receta'],
                include: [
                  {
                    model: Catalogo,
                    as: 'detalle_producto',
                    attributes: [
                      'nombre_medicamento',
                      'forma_farmaceutica',
                      'concentracion',
                      'presentacion',
                    ],
                  },
                ],
              },
            ],
          },
        ],
        order: [[Despacho, 'id_despacho', 'ASC']],
      });

      if (!ticketDB) {
        return res.status(404).json({
          message: 'Ticket no encontrado o no pertenece a esta farmacia.',
        });
      }

      const ticketPlano = ticketDB.get({ plain: true }) as TicketPlano;

      const medicamentos = ticketPlano.Despachos.map((d) => ({
        id_despacho: d.id_despacho,
        id_medicamento: d.id_medicamento,
        cantidad: d.cantidad,
        id_receta: d.Medicamento.id_receta,
        id_producto: d.Medicamento.id_producto,
        nombre_medicamento: d.Medicamento.detalle_producto.nombre_medicamento,
        forma_farmaceutica: d.Medicamento.detalle_producto.forma_farmaceutica,
        concentracion: d.Medicamento.detalle_producto.concentracion,
        presentacion: d.Medicamento.detalle_producto.presentacion,
      }));

      return res.status(200).json({
        message: 'Ticket consultado con éxito.',
        ticket: {
          id_ticket: ticketPlano.id_ticket,
          folio: ticketPlano.folio,
          id_farmacia: ticketPlano.id_farmacia,
          fecha: ticketPlano.fecha,
          firma_digital: ticketPlano.firma_digital,
          medicamentos,
        },
      });
    } catch (error) {
      console.error('Error al consultar ticket:', error);
      return res
        .status(500)
        .json({ message: 'Error interno del servidor al consultar el ticket.' });
    }
  }
}

export default new ConsultarTicket();
