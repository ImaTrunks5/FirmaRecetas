import { Request, Response } from 'express';
import { Despacho } from '../models';
import { sequelize } from '../config/database';
import { Op } from 'sequelize';

export class ConsultarDespacho {
    async consultar(req: Request, res: Response) {
        const {
            medicamentos
        } = req.body as {
            medicamentos: Array<{
                id_medicamento: number;
            }>;
        };

        if (!medicamentos || medicamentos.length===0) {
            return res.status(400).json({ message: 'Falta algún dato obligatorio.' });
        }

        try{
            const idsMedicamentos = medicamentos.map(m => m.id_medicamento);

            const despachosTotales = await Despacho.findAll({
                attributes: [
                    'id_medicamento',
                    [sequelize.fn('SUM', sequelize.col('cantidad')), 'cantidadTotalDespachada'] 
                ],
                where: {
                    id_medicamento: { [Op.in]: idsMedicamentos }
                },
                group: ['id_medicamento'],
                raw: true
            });

            return res.status(200).json({
                message: 'Cantidades despachadas consultadas con éxito.',
                despachos_totales: despachosTotales 
            });

        } catch(error){
            console.error('Error al consultar el despacho:', error);
            return res.status(500).json({ message: 'Error interno del servidor.' });
        }

    }
}

export default new ConsultarDespacho();