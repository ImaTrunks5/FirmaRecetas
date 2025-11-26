import { Response } from 'express';
import { CustomRequest } from '../middleware/auth.middleware';
import { Ticket } from '../models';

interface TicketPlano {
  id_ticket: number;
  folio: string;
  id_farmacia: number;
  fecha: Date;
  firma_digital: string;
}

export class ConsultarTicketsFarmacia {
  async consultar(req: CustomRequest, res: Response) {
    if (!req.userData) {
      return res
        .status(401)
        .json({ message: 'Error de autenticación. Datos de usuario faltantes.' });
    }

    const { rol, entidad } = req.userData; // entidad = id_farmacia

    // Solo farmacias pueden consultar sus tickets
    if (rol !== 'F') {
      return res.status(403).json({
        message: 'Solo usuarios con rol Farmacia pueden consultar sus tickets.',
      });
    }

    const id_farmacia = entidad;

    try {
      const ticketsBD = await Ticket.findAll({
        attributes: ['id_ticket', 'folio', 'id_farmacia', 'fecha', 'firma_digital'],
        where: { id_farmacia },
        order: [['fecha', 'DESC']],
      });

      if (ticketsBD.length === 0) {
        return res.status(200).json({
          message: 'No se encontraron tickets registrados para esta farmacia.',
          tickets: [],
        });
      }

      const tickets = ticketsBD.map((t) => {
        const plain = t.get({ plain: true }) as TicketPlano;

        return {
          id_ticket: plain.id_ticket,
          folio: plain.folio,
          fecha: plain.fecha,
          firma_digital: plain.firma_digital,
        };
      });

      return res.status(200).json({
        message: `Se encontraron ${tickets.length} tickets para esta farmacia.`,
        tickets,
      });
    } catch (error) {
      console.error('Error al consultar tickets de la farmacia:', error);
      return res
        .status(500)
        .json({ message: 'Error interno del servidor al consultar los tickets.' });
    }
  }
}

export default new ConsultarTicketsFarmacia();
