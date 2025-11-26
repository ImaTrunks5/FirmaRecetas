import { Response } from 'express';
import { CustomRequest } from '../middleware/auth.middleware';
import { Catalogo } from '../models';

export class ConsultarCatalogo {
  async consultar(req: CustomRequest, res: Response) {
    if (!req.userData) {
      return res
        .status(401)
        .json({ message: 'Error de autenticación. Datos de usuario faltantes.' });
    }

    const { rol } = req.userData;

    // Solo médico o farmacia pueden consultar el catálogo
    if (rol !== 'M' && rol !== 'F') {
      return res.status(403).json({
        message:
          'Solo usuarios con rol Médico o Farmacia pueden consultar el catálogo de medicamentos.',
      });
    }

    try {
      const catalogo = await Catalogo.findAll({
        order: [
          ['nombre_medicamento', 'ASC'],
          ['concentracion', 'ASC'],
        ],
      });

      if (!catalogo || catalogo.length === 0) {
        return res.status(404).json({
          message: 'No hay medicamentos registrados en el catálogo.',
        });
      }

      return res.status(200).json({
        message: `Se encontraron ${catalogo.length} medicamentos en el catálogo.`,
        catalogo,
      });
    } catch (error) {
      console.error('Error al consultar catálogo:', error);
      return res.status(500).json({
        message: 'Error interno del servidor al obtener el catálogo.',
      });
    }
  }
}

export default new ConsultarCatalogo();
