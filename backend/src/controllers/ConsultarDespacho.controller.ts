import { Request, Response } from 'express';
import { Despacho } from '../models';
import { sequelize } from '../config/database';
import { Op } from 'sequelize';

export class ConsultarDespacho {
    async consultar(req: Request, res: Response) {
        const { medicamentos } = req.body as {
            medicamentos: Array<{ id_medicamento: number }>;
        };

        if (!medicamentos || medicamentos.length === 0) {
            return res.status(400).json({ message: 'Falta algún dato obligatorio.' });
        }

        try {
            const idsSolicitados = medicamentos.map(m => m.id_medicamento);

            const despachosBD = await Despacho.findAll({
                attributes: [
                    'id_medicamento',
                    [sequelize.fn('SUM', sequelize.col('cantidad')), 'cantidadTotalDespachada']
                ],
                where: {
                    id_medicamento: { [Op.in]: idsSolicitados }
                },
                group: ['id_medicamento'],
                raw: true
            }) as unknown as Array<{ id_medicamento: number, cantidadTotalDespachada: string }>;

            const resultadosFinales = idsSolicitados.map(id => {

                const encontrado = despachosBD.find(d => d.id_medicamento === id);
                
                return {
                    id_medicamento: id,
                    cantidad_despachada: encontrado ? Number(encontrado.cantidadTotalDespachada) : 0
                };
            });

            return res.status(200).json({
                message: 'Cantidades despachadas consultadas con éxito.',
                despachos: resultadosFinales 
            });

        } catch (error) {
            console.error('Error al consultar el despacho:', error);
            return res.status(500).json({ message: 'Error interno del servidor.' });
        }
    }
}

export default new ConsultarDespacho();