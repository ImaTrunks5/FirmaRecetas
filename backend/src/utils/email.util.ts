import nodemailer from 'nodemailer';
import jwt from 'jsonwebtoken';
import { Usuario } from '../models';

const transporter = nodemailer.createTransport({
    service: 'gmail', 
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

export async function enviarCorreoActivacion(usuario: Usuario): Promise<void> {
    
    // Generación de Token JWT para Activación
    const token = jwt.sign(
        { id: usuario.id_usuario },
        process.env.JWT_ACTIVATION_SECRET as string,
        { expiresIn: '24h' },
    );

    const activationLink = `http://localhost:4000/autenticacion/activarCuenta/${token}`; 

    // Cuerpo de correo
    const mailOptions = {
        from: `Tu Sistema <${process.env.EMAIL_USER}>`,
        to: usuario.email,
        subject: 'Activación de Cuenta',
        html: `
            <h1>¡Bienvenido(a) al sistema!</h1>
            <p>Gracias por registrarte. Por favor, haz clic en el siguiente enlace para activar tu cuenta:</p>
            <p><a href="${activationLink}">Activar mi Cuenta Ahora</a></p>
            <p>Si no puedes hacer clic, copia y pega esta dirección en tu navegador: ${activationLink}</p>
            <p>Este enlace es válido por 24 horas.</p>
        `,
    };
    await transporter.sendMail(mailOptions);
}