import { Response } from 'express';
import { CustomRequest } from '../middleware/auth.middleware';
import { Inventario } from '../models';

export class ActualizarInventario {
  async actualizar(req: CustomRequest, res: Response) {
    if (!req.userData) {
      return res.status(401).json({ message: 'Error de autenticación.' });
    }
    const id_farmacia = req.userData.entidad;

    // Interface correcta basada en lo que envías
    const { productos } = req.body as {
      productos: Array<{
        id_inventario: number;
        stock: number;
      }>;
    };

    if (!productos || productos.length === 0) {
      return res.status(400).json({ message: 'Falta información.' });
    }

    try {
      const promesasDeActualizacion = productos.map((producto) => {
        return Inventario.update(
          { stock: producto.stock },
          {
            where: {
              id_inventario: producto.id_inventario,
              id_farmacia: id_farmacia,
            },
          },
        );
      });

      await Promise.all(promesasDeActualizacion);

      return res.status(200).json({ message: 'Inventario actualizado correctamente.' });
    } catch (error) {
      console.error('Error al actualizar inventario:', error);
      return res.status(500).json({
        message: 'Error interno del servidor al actualizar el inventario.',
        error,
      });
    }
  }
}

export default new ActualizarInventario();
