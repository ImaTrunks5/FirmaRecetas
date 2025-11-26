import { Request, Response } from 'express';
import { Usuario, Medico, Farmacia, Paciente } from '../models';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { enviarCorreoActivacion, enviarCorreoRecuperacionContraseña } from '../utils/email.util';

const ESTADO_CUENTA = {
  P: {
    status: 403,
    message: 'Cuenta pendiente de recuperación. Se ha reenviado el correo de verificación.',
  },
  I: { status: 403, message: 'Cuenta no verificada. Se ha reenviado el correo de activación.' },
  S: { status: 403, message: 'Cuenta suspendida. Contacta al administrador.' },
};

export const iniciarSesion = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const usuario = await Usuario.findOne({ where: { email } });

    if (!usuario) {
      return res.status(401).json({ mensaje: 'Credenciales inválidas' });
    }

    const valido = await bcrypt.compare(password, usuario.password);
    if (!valido) {
      return res.status(401).json({ mensaje: 'Credenciales inválidas' });
    }

    if (usuario.estatus_cuenta !== 'A') {
      const estadoActual = usuario.estatus_cuenta as keyof typeof ESTADO_CUENTA;
      const respuesta = ESTADO_CUENTA[estadoActual] || {
        status: 401,
        message: 'Estado de cuenta no válido.',
      };

      try {
        if (estadoActual === 'I') {
          await enviarCorreoActivacion(usuario);
        } else if (estadoActual === 'P') {
          await enviarCorreoRecuperacionContraseña(usuario);
        }
      } catch (emailError) {
        console.error('Advertencia: No se pudo reenviar el correo automático:', emailError);
      }

      return res.status(respuesta.status).json({ mensaje: respuesta.message });
    }

    let id_entidad: number | undefined;

    switch (usuario.rol) {
      case 'M':
        const medico = await Medico.findOne({
          where: { id_usuario: usuario.id_usuario },
          attributes: ['id_medico'],
        });
        if (medico) id_entidad = medico.id_medico;
        break;
      case 'F':
        const farmacia = await Farmacia.findOne({
          where: { id_usuario: usuario.id_usuario },
          attributes: ['id_farmacia'],
        });
        if (farmacia) id_entidad = farmacia.id_farmacia;
        break;
      case 'P':
        const paciente = await Paciente.findOne({
          where: { id_usuario: usuario.id_usuario },
          attributes: ['id_paciente'],
        });
        if (paciente) id_entidad = paciente.id_paciente;
        break;
      case 'A':
        break;
      default:
        id_entidad = undefined;
        break;
    }

    if (usuario.rol !== 'A' && id_entidad === undefined) {
      console.error(
        `Error Crítico: Usuario ID ${usuario.id_usuario} (Rol ${usuario.rol}) no tiene registro en su tabla correspondiente.`,
      );
      return res.status(500).json({ mensaje: 'Error interno: Perfil de usuario incompleto.' });
    }

    const token = jwt.sign(
      {
        usuario: {
          id: usuario.id_usuario,
          rol: usuario.rol,
          entidad: id_entidad,
        },
      },
      process.env.JWT_SECRET as string,
      { expiresIn: '2h' },
    );

    res.json({ mensaje: 'Login exitoso', token });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ error: 'Error interno al iniciar sesión' });
  }
};
