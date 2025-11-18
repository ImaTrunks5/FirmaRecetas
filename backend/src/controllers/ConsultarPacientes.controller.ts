import { Request, Response } from 'express';
import { CustomRequest } from '../middleware/auth.middleware';
import { Paciente, Vinculo } from '../models';
import { sequelize } from '../config/database';
import { Op } from 'sequelize';

export class ConsultarPacientes {
    async consultar(req: CustomRequest, res: Response) {
        if (!req.userData) {
            return res.status(401).json({ message: 'Error de autenticación. Datos de usuario faltantes.' });
        }

        const id_medico = req.userData.entidad;

        try{
            const vinculos = await Vinculo.findAll({
                attributes: ['id_paciente'],
                where: {id_medico},
                raw: true
            }) as {id_paciente: number}[];

            const ids_pacientes = vinculos.map(v => v.id_paciente);

            if (ids_pacientes.length === 0) {
                return res.status(200).json({
                    message: 'No se encontraron pacientes vinculados a este médico.',
                    pacientes: []
                });
            }

            const pacientes = await Paciente.findAll({
                where: {
                    id_paciente: {
                        [Op.in]: ids_pacientes 
                    }
                }
            });

            return res.status(200).json({
                message: `Se encontraron ${pacientes.length} pacientes vinculados.`,
                pacientes: pacientes
            });

        } catch(error){
            console.error('Error al consultar pacientes:', error);
            return res.status(500).json({ message: 'Error interno del servidor al consultar pacientes.' });}
    }
}

export default new ConsultarPacientes();