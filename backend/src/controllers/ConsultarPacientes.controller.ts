import { Response } from 'express';
import { CustomRequest } from '../middleware/auth.middleware';
import { Paciente, Vinculo } from '../models';

export class ConsultarPacientes {
    async consultar(req: CustomRequest, res: Response) {
        if (!req.userData) {
            return res.status(401).json({ message: 'Error de autenticación.' });
        }

        const id_medico = req.userData.entidad;

        try {
            const pacientes = await Paciente.findAll({
                include: [{
                    model: Vinculo,
                    where: { id_medico: id_medico },
                    attributes: [],
                    required: true
                }],
                order: [['nombre_completo', 'ASC']]
            });

            if (pacientes.length === 0) {
                return res.status(200).json({
                    message: 'No se encontraron pacientes vinculados.',
                    pacientes: []
                });
            }

            return res.status(200).json({
                message: `Se encontraron ${pacientes.length} pacientes vinculados.`,
                pacientes: pacientes
            });

        } catch (error) {
            console.error('Error al consultar pacientes:', error);
            return res.status(500).json({ message: 'Error interno del servidor.' });
        }
    }
}

export default new ConsultarPacientes();