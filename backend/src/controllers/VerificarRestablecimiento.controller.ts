import { Response } from 'express';
import { CustomRequest } from '../middleware/auth.middleware';
import { Usuario } from '../models';

export class VerificarRestablecimiento {
    async verificar(req: CustomRequest, res: Response) {
        if (!req.userData || !req.userData.id) {
            return res.status(401).json({ message: 'Token no proporcionado o inválido.' });
        }

        const userId = req.userData.id;

        try {
            const usuario = await Usuario.findByPk(userId, {
                attributes: ['estatus_cuenta']
            });

            if (!usuario) {
                return res.status(404).json({ message: 'Usuario no encontrado.' });
            }

            if (usuario.estatus_cuenta === 'P') {
                return res.status(200).json({ 
                    valido: true,
                    message: 'Token válido. Puede proceder a cambiar la contraseña.', 
                });
            }
            
            return res.status(409).json({ 
                valido: false,
                message: 'Este enlace ya fue utilizado o la cuenta no requiere restablecimiento.' 
            });

        } catch (error) {
            console.error('Error al verificar estado de cuenta:', error);
            return res.status(500).json({ message: 'Error interno del servidor.' });
        }
    }
}

export default new VerificarRestablecimiento();