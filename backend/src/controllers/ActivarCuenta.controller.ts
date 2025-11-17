import { Request, Response } from 'express';
import { Usuario } from '../models';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { sequelize } from '../config/database';

export class ControladorActivacion {
    async activar(req: Request, res: Response) {
        const token = req.params.token; 

        if (!token) {
            return res.status(400).send('Error: Falta el token de activación en la URL.');
        }

        const activationSecret = process.env.JWT_ACTIVATION_SECRET;
        if (!activationSecret) {
            console.error("Falta la variable de entorno JWT_ACTIVATION_SECRET.");
            return res.status(500).send('Error interno del servidor: Falta configuración de seguridad.');
        }

        try {
            const decoded = jwt.verify(
                token,
                activationSecret 
            ) as JwtPayload;

            const userId = decoded.id;
            const tx = await sequelize.transaction();

            try {
                // Actualizando estado de cuenta
                const [rowsAffected] = await Usuario.update(
                    { estatus_cuenta: 'A' },
                    {
                        where: {
                            id_usuario: userId,
                            estatus_cuenta: 'I',
                        },
                        transaction: tx,
                    },
                );

                if (rowsAffected === 0) {
                    await tx.rollback();
                    return res.status(404).send('Error: Cuenta ya activa o no encontrada.');
                }

                await tx.commit();
                
                return res.status(200).send('<h1>Cuenta activada con éxito.</p>');

            } catch (dbError) {
                await tx.rollback();
                console.error('Error de BD en activación:', dbError);
                return res.status(500).send('Error interno del servidor durante la activación de BD.');
            }

        } catch (error) {
            if (error instanceof jwt.TokenExpiredError) {
                return res.status(401).send('Error: El enlace de activación ha expirado.');
            }
            if (error instanceof jwt.JsonWebTokenError) {
                return res.status(401).send('Error: Token de activación inválido o alterado.');
            }

            console.error('Error durante la activación:', error);
            return res.status(500).send('Error interno del servidor.');
        }
    }
}

export default new ControladorActivacion();