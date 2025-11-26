import { Request, Response } from 'express';
import { sequelize } from '../config/database';
import { Usuario } from '../models';
import { enviarCorreoRecuperacionContraseña } from '../utils/email.util';
import { Op } from 'sequelize';

export class RestablecerContraseñaFirma {
  async solicitar(req: Request, res: Response) {
    const { email } = req.body as { email: string };

    if (!email) {
      return res.status(400).json({ message: 'Falta algún dato obligatorio.' });
    }

    const tx = await sequelize.transaction();
    try {
      const usuario = await Usuario.findOne({
        where: {
          email: email,
          estatus_cuenta: { [Op.ne]: 'S' },
        },
        transaction: tx,
      });

      if (usuario) {
        const [filasActualizadas] = await Usuario.update(
          { estatus_cuenta: 'P' },
          {
            where: { id_usuario: usuario.id_usuario },
            transaction: tx,
          },
        );

        if (filasActualizadas > 0) {
          await enviarCorreoRecuperacionContraseña(usuario);
        }
      }

      await tx.commit();

      return res
        .status(200)
        .json({
          message:
            'Si la cuenta existe y está activa, recibirá un correo con instrucciones para restablecer su contraseña.',
        });
    } catch (error: unknown) {
      await tx.rollback();
      console.error('Error al procesar la solicitud de restablecimiento:', error);
      return res
        .status(500)
        .json({ message: 'Error interno del servidor. Por favor intente más tarde.' });
    }
  }
}

export default new RestablecerContraseñaFirma();
