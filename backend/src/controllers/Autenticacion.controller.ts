import { Request, Response } from 'express';
import { Usuario, Medico, Farmacia } from '../models';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { enviarCorreoActivacion } from '../utils/email.util';

const ESTADO_CUENTA = {
    'P': { status: 403, message: 'Cuenta por recuperar contraseña. Revisa tu correo electrónico.' },
    'I': { status: 403, message: 'Cuenta no verificada. Revisa tu correo electrónico.' },
    'S': { status: 403, message: 'Cuenta suspendida por incumplimiento. Contacta al administrador.' }
};

export const iniciarSesion = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const usuario = await Usuario.findOne({ where: { email } });
    if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });

    const valido = await bcrypt.compare(password, usuario.password);
    if (!valido) return res.status(401).json({ mensaje: 'Contrasenia Incorrecta' });

    if (usuario.estatus_cuenta !== 'A') {
        const estadoActual = usuario.estatus_cuenta as keyof typeof ESTADO_CUENTA;
        const respuesta = ESTADO_CUENTA[estadoActual];
        if(estadoActual === 'P'){
          try {
            await enviarCorreoActivacion(usuario);
          } catch (emailError) {
            console.error('El correo de activación no pudo ser enviado:', emailError);
          }
        }       
        return res.status(respuesta.status).json({ mensaje: respuesta.message });
    }

    let id_entidad;

    switch(usuario.rol){
      case 'M':
              const medico = await Medico.findOne({where: {id_usuario: usuario.id_usuario}, attributes: ['id_medico']});
              if(medico) id_entidad = medico.id_medico;
              break;
      case 'F':
              const farmacia = await Farmacia.findOne({where: {id_usuario: usuario.id_usuario}, attributes: ['id_farmacia']});
              if(farmacia) id_entidad = farmacia.id_farmacia;
              break;
      default:
              id_entidad = undefined;
              break;
    }

    if (usuario.rol !== 'A' && id_entidad === undefined) {
      return res.status(500).json({ mensaje: 'Error: Entidad (Médico/Farmacia) no encontrada para este usuario.' });
    }
    
    const secret = process.env.JWT_SECRET as string;
    console.log('Firma con Secret:', secret); // Imprime el valor para verificar


    const token = jwt.sign(
      { 
        id: usuario.id_usuario,
        rol: usuario.rol,
        entidad: id_entidad
       },
      process.env.JWT_SECRET as string,
      { expiresIn: '2h' },
    );

    res.json({ mensaje: 'Login exitoso', token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al inicar sesion' });
  }
};
