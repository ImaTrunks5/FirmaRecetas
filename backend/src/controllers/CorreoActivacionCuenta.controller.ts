import { Request, Response } from 'express';
import { Usuario } from '../models';
import { enviarCorreoActivacion } from '../utils/email.util';

export const enviarCorreo = async (req: Request, res: Response) => {
    try {
        const { email } = req.body;
        
        // Buscando usuario
        const usuario = await Usuario.findOne({ where: { email } });
        if (!usuario) {
            return res.json({ mensaje: 'Usuario no encontrado.' });
        }
        
        // Validando estado de cuenta
        if (usuario.estatus_cuenta === 'A') {
            return res.status(400).json({ mensaje: 'La cuenta ya se encuentra activa.' });
        }

        // Enviando correo de activación
        await enviarCorreoActivacion(usuario);
        res.json({ mensaje: 'Correo de activación enviado con éxito.' });
        
    } catch (error) {
        console.error('Error al enviar correo de activación:', error);
        res.status(500).json({ error: 'Error interno del servidor al enviar el correo.' });
    }
};