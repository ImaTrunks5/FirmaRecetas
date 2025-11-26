import { Request, Response } from 'express';
import { sequelize } from '../config/database';
import bcrypt from 'bcryptjs';
import { Usuario, Paciente } from '../models';
import { enviarCorreoActivacion } from '../utils/email.util';

const ROL_POR_DEFECTO = 'P';
const ESTATUS_POR_DEFECTO = 'I';

export class RegistrarPaciente {
  async registrar(req: Request, res: Response) {
    const { email, password, CURP } = req.body as {
      email: string;
      password: string;
      CURP: string;
    };

    if (!email || !password || !CURP) {
      return res
        .status(400)
        .json({ message: 'Falta algún dato obligatorio (email, password, CURP).' });
    }

    const tx = await sequelize.transaction();

    try {
      const paciente = await Paciente.findOne({
        where: { CURP },
        transaction: tx,
      });

      if (!paciente) {
        await tx.rollback();
        return res.status(404).json({
          mensaje:
            'No se encontró un expediente con esa CURP. Acuda a consulta para darse de alta primero.',
        });
      }

      if (paciente.getDataValue('id_usuario')) {
        await tx.rollback();
        return res.status(409).json({
          mensaje: 'Este paciente ya cuenta con un usuario registrado.',
        });
      }

      const hashAcceso = await bcrypt.hash(password, 12);

      const usuario = await Usuario.create(
        {
          email,
          password: hashAcceso,
          rol: ROL_POR_DEFECTO,
          estatus_cuenta: ESTATUS_POR_DEFECTO,
        },
        { transaction: tx },
      );

      await Paciente.update(
        {
          id_usuario: usuario.getDataValue('id_usuario'),
          email: email,
        },
        {
          where: { id_paciente: paciente.getDataValue('id_paciente') },
          transaction: tx,
        },
      );

      try {
        await enviarCorreoActivacion(usuario);
      } catch (emailError) {
        console.error('Advertencia: Usuario creado pero falló el envío de correo.', emailError);
      }

      await tx.commit();
      return res
        .status(201)
        .json({ message: 'Registro de paciente exitoso. Revise su correo para activar.' });
    } catch (error: unknown) {
      await tx.rollback();
      console.error('Error al registrar al paciente:', error);

      const dbError = error as { original?: { code?: string } };

      if (dbError.original?.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: 'El correo electrónico ya está registrado.' });
      }

      return res.status(500).json({ message: 'Error interno del servidor.' });
    }
  }
}

export default new RegistrarPaciente();
