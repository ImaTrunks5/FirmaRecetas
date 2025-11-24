import { Request, Response } from 'express';
import { Catalogo } from '../models';

export class ConsultarCatalogo {
    async consultar(req: Request, res: Response) {
        try {
            const catalogo = await Catalogo.findAll({
                order: [
                    ['nombre_medicamento', 'ASC'],
                    ['concentracion', 'ASC']
                ]
            });

            if (!catalogo || catalogo.length === 0) {
                return res.status(404).json({ 
                    message: 'No hay medicamentos registrados en el catálogo.' 
                });
            }

            return res.status(200).json(catalogo);

        } catch (error) {
            console.error('Error al consultar catálogo:', error);
            return res.status(500).json({ 
                message: 'Error interno del servidor al obtener el catálogo.' 
            });
        }
    }
}

export default new ConsultarCatalogo();