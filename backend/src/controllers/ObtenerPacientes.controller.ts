import { Request, Response } from 'express';
import { Paciente, Vinculo } from '../models';

export class PacienteController {
  async consultar(req: Request, res: Response) {
    try {
      const pacientes = await Paciente.findAll({
        include: [
          {
            model: Vinculo,
            attributes: [],
            required: true,
          },
        ],
        order: [['nombre_completo', 'ASC']],
      });

      return res.status(200).json({
        ok: true,
        message:
          pacientes.length > 0
            ? `Se encontraron ${pacientes.length} pacientes vinculados.`
            : 'No se encontraron pacientes vinculados.',
        data: pacientes,
      });
    } catch (error) {
      console.error('Error al consultar pacientes:', error);
      return res.status(500).json({
        ok: false,
        message: 'Error interno del servidor.',
      });
    }
  }
}

export default new PacienteController();
