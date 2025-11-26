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
  const token = jwt.sign({ id: usuario.id_usuario }, process.env.JWT_ACTIVATION_SECRET as string, {
    expiresIn: '24h',
  });

  const activationLink = `http://localhost:4000/autenticacion/activarCuenta/${token}`;

  const mailValidation = {
    from: `VERUM - ¡La verdad en cada receta! <${process.env.EMAIL_USER}>`,
    to: usuario.email,
    subject: 'Activa tu cuenta de VERUM',
    html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333333; max-width: 600px; margin: 0 auto; background-color: #FFFFFF; border: 1px solid #CFE0E9;">

                <div style="background-color: #6A89CC; padding: 20px; text-align: center;">
                    <h1 style="color: #FFFFFF; margin: 0; font-size: 28px;">VERUM</h1>
                    <p style="color: #FFFFFF; margin: 0; font-size: 14px;">¡La verdad en cada receta!</p>
                </div>

                <div style="padding: 30px;">
                    <h2 style="color: #6A89CC; font-size: 22px; margin-top: 0;">¡Bienvenido(a) a la plataforma!</h2>

                    <p style="font-size: 16px;">
                        Hola,
                        <br><br>
                        Gracias por registrarte en <strong>VERUM</strong>. Para completar la creación de tu cuenta y comenzar a utilizar nuestros servicios de firma digital de recetas, por favor, haz clic en el botón de abajo.
                    </p>

                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${activationLink}"
                           style="background-color: #6A89CC;
                                  color: #FFFFFF;
                                  padding: 12px 25px;
                                  text-decoration: none;
                                  border-radius: 8px;
                                  font-size: 18px;
                                  font-weight: bold;
                                  display: inline-block;">
                            Activar mi Cuenta Ahora
                        </a>
                    </div>

                    <p style="font-size: 14px; color: #555555; text-align: center; border-top: 1px dashed #CFE0E9; padding-top: 20px;">
                        Este enlace de activación es <strong>válido por 24 horas</strong>.<br>
                        Si tienes problemas, copia y pega el siguiente enlace en tu navegador:
                        <br>
                        <a href="${activationLink}" style="color: #6A89CC; word-break: break-all;">${activationLink}</a>
                    </p>

                </div>

                <div style="background-color: #F8F8F8; padding: 15px; text-align: center; font-size: 12px; color: #AAAAAA;">
                    <p style="margin: 0;">Plataforma VERUM &copy; ${new Date().getFullYear()}.</p>
                    <p style="margin: 5px 0 0;">Si recibiste este correo por error, por favor ignóralo.</p>
                </div>

            </div>
        `,
  };
  await transporter.sendMail(mailValidation);
}

export async function enviarCorreoRecuperacionContraseña(usuario: Usuario): Promise<void> {
  const token = jwt.sign({ id: usuario.id_usuario }, process.env.JWT_ACTIVATION_SECRET as string, {
    expiresIn: '1h',
  });

  //Corregir Api a front para que solicite contraseña nueva y luego el front mande contraseña nueva y token para id_usuario
  const recoveryLink = `http://localhost:4000/autenticacion/actualizarContraseña/${token}`;

  const mailOptions = {
    from: `VERUM - Recuperación de Cuenta <${process.env.EMAIL_USER}>`,
    to: usuario.email,
    subject: 'Restablecimiento de Contraseña para tu cuenta VERUM',
    html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333333; max-width: 600px; margin: 0 auto; background-color: #FFFFFF; border: 1px solid #CFE0E9;">

                <div style="background-color: #6A89CC; padding: 20px; text-align: center;">
                    <h1 style="color: #FFFFFF; margin: 0; font-size: 28px;">VERUM</h1>
                    <p style="color: #FFFFFF; margin: 0; font-size: 14px;">¡La verdad en cada receta!</p>
                </div>

                <div style="padding: 30px;">
                    <h2 style="color: #6A89CC; font-size: 22px; margin-top: 0;">Solicitud de Restablecimiento de Contraseña</h2>

                    <p style="font-size: 16px;">
                        Hola,
                        <br><br>
                        Hemos recibido una solicitud para restablecer la contraseña de tu cuenta VERUM.
                        <br><br>
                        Para crear una nueva contraseña, haz clic en el botón de abajo:
                    </p>

                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${recoveryLink}"
                           style="background-color: #6A89CC;
                                  color: #FFFFFF;
                                  padding: 12px 25px;
                                  text-decoration: none;
                                  border-radius: 8px;
                                  font-size: 18px;
                                  font-weight: bold;
                                  display: inline-block;">
                            Restablecer Contraseña
                        </a>
                    </div>

                    <p style="font-size: 14px; color: #555555; text-align: center; border-top: 1px dashed #CFE0E9; padding-top: 20px;">
                        Este enlace es de un solo uso y <strong>expirará en 1 hora</strong>.<br>
                        Si tienes problemas, copia y pega el siguiente enlace en tu navegador:
                        <br>
                        <a href="${recoveryLink}" style="color: #6A89CC; word-break: break-all;">${recoveryLink}</a>
                    </p>

                </div>

                <div style="background-color: #F8F8F8; padding: 15px; text-align: center; font-size: 12px; color: #AAAAAA;">
                    <p style="margin: 0;">Plataforma VERUM &copy; ${new Date().getFullYear()}.</p>
                    <p style="margin: 5px 0 0;">Este correo fue generado automáticamente. Por favor no respondas a este mensaje.</p>
                </div>

            </div>
        `,
  };
  await transporter.sendMail(mailOptions);
}

export async function enviarCorreoRecetaMedica(params: {
  para: string; // correo del paciente
  nombrePaciente: string;
  folio: string;
  pdfReceta: Buffer;
  correoMedico?: string; // opcional: CC al médico
}) {
  const { para, nombrePaciente, folio, pdfReceta, correoMedico } = params;

  const mailOptions = {
    from: `VERUM - Receta Médica <${process.env.EMAIL_USER}>`,
    to: para,
    // Si quieres mandar copia al médico:
    cc: correoMedico || undefined,
    subject: `Tu receta médica VERUM - Folio ${folio}`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333333; max-width: 600px; margin: 0 auto; background-color: #FFFFFF; border: 1px solid #CFE0E9;">

        <div style="background-color: #6A89CC; padding: 20px; text-align: center;">
          <h1 style="color: #FFFFFF; margin: 0; font-size: 28px;">VERUM</h1>
          <p style="color: #FFFFFF; margin: 0; font-size: 14px;">¡La verdad en cada receta!</p>
        </div>

        <div style="padding: 30px;">
          <h2 style="color: #6A89CC; font-size: 22px; margin-top: 0;">Tu receta médica digital</h2>

          <p style="font-size: 16px;">
            Hola <strong>${nombrePaciente}</strong>,
            <br><br>
            Tu receta médica con folio <strong>${folio}</strong> ha sido generada y firmada digitalmente en la plataforma <strong>VERUM</strong>.
          </p>

          <p style="font-size: 16px;">
            En el archivo PDF adjunto encontrarás:
          </p>

          <ul style="font-size: 14px; padding-left: 20px;">
            <li>Los datos del médico que emitió la receta.</li>
            <li>Tus datos como paciente.</li>
            <li>Los medicamentos e indicaciones correspondientes.</li>
            <li>El código QR para verificar la autenticidad de la receta.</li>
          </ul>

          <p style="font-size: 14px; color: #555555; margin-top: 20px;">
            Te recomendamos conservar este archivo y mostrarlo en la farmacia al momento de surtir tu receta.
          </p>
        </div>

        <div style="background-color: #F8F8F8; padding: 15px; text-align: center; font-size: 12px; color: #AAAAAA;">
          <p style="margin: 0;">Plataforma VERUM &copy; ${new Date().getFullYear()}.</p>
          <p style="margin: 5px 0 0;">Este correo fue generado automáticamente. Por favor, no respondas a este mensaje.</p>
        </div>

      </div>
    `,
    attachments: [
      {
        filename: `Receta-${folio}.pdf`,
        content: pdfReceta,
        contentType: 'application/pdf',
      },
    ],
  };

  await transporter.sendMail(mailOptions);
}
