import { Response } from 'express';
import { CustomRequest } from '../middleware/auth.middleware';
import { Inventario } from '../models';

export class RegistrarInventario{
    async registrar(req:CustomRequest, res:Response){
        if (!req.userData) {
            return res.status(401).json({ message: 'Error de autenticación.' });
        }
        const id_farmacia= req.userData.entidad;

        const{
            productos
        } = req.body as {
            productos: Array<{
                id_producto: number;
                stock: number;
            }>;
        }

        if(!productos || productos.length === 0){
            return res.status(400).json({ message: 'Falta información.' });
        }

        try {
            const inventario = productos.map(producto => ({
                id_producto: producto.id_producto,
                id_farmacia: id_farmacia,
                stock: producto.stock,
            }));

            const nuevosRegistros = await Inventario.bulkCreate(inventario);

            return res.status(200).json({message: 'Inventario registrado correctamente.'});
        } catch (error){
            console.error('Error al registrar inventario:', error);
            return res.status(500).json({ 
                message: 'Error interno del servidor al registrar el inventario.', 
                error 
            });
        }


    }

}

export default new RegistrarInventario();