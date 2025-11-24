import { Response } from 'express';
import { CustomRequest } from '../middleware/auth.middleware';
import { Usuario } from '../models';
import { sequelize } from '../config/database';
import bcrypt from 'bcryptjs';
import { Op } from 'sequelize';

export class ActualizarContraseña {
    async actualizar(req: CustomRequest, res: Response) {
        if (!req.userData || !req.userData.id) {
            return res.status(401).json({ message: 'Acceso denegado. Token inválido o no procesado.' });
        }

        const id_usuario = req.userData.id;
        
        const { password } = req.body as { password: string };

        if (!password) {
             return res.status(400).json({ message: 'Falta la contraseña' });
        }

        const tx = await sequelize.transaction();

        try {
            const hashPassword = await bcrypt.hash(password, 12);

            const [rowsAffected] = await Usuario.update(
                {
                    password: hashPassword,
                    estatus_cuenta: 'A'
                },
                {
                    where: { 
                        id_usuario: id_usuario,
                        estatus_cuenta: { [Op.ne]: 'S' } 
                    },
                    transaction: tx,
                },
            );
 
            if (rowsAffected === 0) {
                await tx.rollback();
                return res.status(404).json({ 
                    message: 'No se pudo actualizar. El usuario no existe o la cuenta está suspendida.' 
                });
            }

            await tx.commit();
            
            return res.status(200).json({ message: 'Contraseña actualizada y cuenta activada correctamente.' });

        } catch (error) {
            await tx.rollback();
            console.error('Error al actualizar contraseña:', error);
            return res.status(500).json({ message: 'Error interno del servidor al actualizar credenciales.' });
        }
    }
}

export default new ActualizarContraseña();