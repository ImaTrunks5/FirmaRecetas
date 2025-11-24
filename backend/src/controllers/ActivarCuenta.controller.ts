import { Request, Response } from 'express';
import { Usuario } from '../models';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { sequelize } from '../config/database';
// Asegúrate de que el nombre del archivo coincida (htmlTemplates vs htmlTemplares)
import { getHtmlResponse } from '../utils/htmlTemplates.util'; 

export class ControladorActivacion {
    async activar(req: Request, res: Response) {
        const token = req.params.token; 

        // 1. Validación inicial (HTML)
        if (!token) {
            const html = getHtmlResponse('Enlace Incompleto', 'Falta el token de activación en la URL.', true);
            return res.status(400).send(html);
        }

        const activationSecret = process.env.JWT_ACTIVATION_SECRET;
        if (!activationSecret) {
            console.error("Falta la variable de entorno JWT_ACTIVATION_SECRET.");
            const html = getHtmlResponse('Error de Sistema', 'Error de configuración interno. Contacte a soporte.', true);
            return res.status(500).send(html);
        }

        try {
            // 2. Verificación del Token
            const decoded = jwt.verify(token, activationSecret) as JwtPayload;
            const userId = decoded.id;

            // --- INICIO ZONA BASE DE DATOS (Try Interno) ---
            const tx = await sequelize.transaction();

            try {
                // Actualizando estado de cuenta
                const [rowsAffected] = await Usuario.update(
                    { estatus_cuenta: 'A' },
                    {
                        where: {
                            id_usuario: userId,
                            estatus_cuenta: 'I', // Solo activamos si estaba 'I' (Inactiva)
                        },
                        transaction: tx,
                    },
                );

                if (rowsAffected === 0) {
                    await tx.rollback();
                    // Puede ser que ya estuviera activa o el usuario no exista
                    const html = getHtmlResponse(
                        'Enlace No Válido', 
                        'Esta cuenta ya ha sido activada anteriormente o el usuario no existe.', 
                        true
                    );
                    return res.status(404).send(html);
                }

                await tx.commit();
                
                // --- ÉXITO TOTAL ---
                const html = getHtmlResponse(
                    '¡Cuenta Activada!', 
                    'Tu cuenta ha sido verificada correctamente. Ya puedes cerrar esta pestaña e iniciar sesión en la aplicación.',
                    false // false = Color Azul (Éxito)
                );
                return res.status(200).send(html);

            } catch (dbError) {
                // Error exclusivo de Base de Datos -> Hacemos Rollback
                await tx.rollback();
                console.error('Error de BD en activación:', dbError);
                
                const html = getHtmlResponse('Error de Servicio', 'Ocurrió un problema al guardar la activación. Intente nuevamente.', true);
                return res.status(500).send(html);
            }
            // --- FIN ZONA BASE DE DATOS ---

        } catch (error) {
            // 3. Manejo de Errores de JWT (Try Exterior)
            let mensaje = 'Ocurrió un error inesperado.';
            
            if (error instanceof jwt.TokenExpiredError) {
                mensaje = 'El enlace de activación ha caducado (24h). Por favor, solicita uno nuevo.';
            } else if (error instanceof jwt.JsonWebTokenError) {
                mensaje = 'El enlace de activación es inválido o está dañado.';
            } else {
                console.error('Error desconocido durante la activación:', error);
            }

            const html = getHtmlResponse('Error de Activación', mensaje, true); // true = Color Rojo (Error)
            return res.status(401).send(html);
        }
    }
}

export default new ControladorActivacion();