import { Request, Response } from 'express';
import { Inventario } from '../models/Inventario.model';
import { Catalogo } from '../models/Catalogo.model';

class ConsultarInventarioController {
  async consultarPorFarmacia(req: Request, res: Response): Promise<void> {
    try {
      const { id_farmacia } = req.params;

      if (!id_farmacia) {
        res.status(400).json({
          error: 'El ID de la farmacia es requerido',
        });
        return;
      }

      const inventario = await Inventario.findAll({
        where: {
          id_farmacia: Number(id_farmacia),
        },
        include: [
          {
            model: Catalogo,
            attributes: [
              'id_producto',
              'nombre_medicamento',
              'forma_farmaceutica',
              'concentracion',
              'presentacion',
            ],
          },
        ],
        attributes: ['id_inventario', 'id_producto', 'stock'],
      });

      res.status(200).json({
        mensaje: 'Inventario consultado exitosamente',
        inventario,
      });
    } catch (error) {
      console.error('Error al consultar inventario:', error);
      res.status(500).json({
        error: 'Error al consultar el inventario de la farmacia',
      });
    }
  }
}

export default new ConsultarInventarioController();
