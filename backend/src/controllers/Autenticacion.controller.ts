import { Request, Response } from 'express';
import { Usuario } from '../models';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

//Segun yo, esta no se ocupa
export const registrarUsuario = async (req: Request, res: Response) => {
  try {
    const { email, password, rol, estatus_cuenta } = req.body;

    const existente = await Usuario.findOne({ where: { email } });
    if (existente) return res.status(400).json({ mensaje: 'El correo ya está registrado.' });

    const hash = await bcrypt.hash(password, 10);

    const nuevo = await Usuario.create({ email, password: hash, rol, estatus_cuenta });
    res.status(201).json({ mensaje: 'Usuario creado', usuario: nuevo });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al registrar usuario' });
  }
};

export const iniciarSesion = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const usuario = await Usuario.findOne({ where: { email } });
    if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });

    const valido = await bcrypt.compare(password, usuario.password);
    if (!valido) return res.status(401).json({ mensaje: 'Contrasenia Incorrecta' });

    const token = jwt.sign(
      { id: usuario.id_usuario, email: usuario.email },
      process.env.JWT_SECRET as string,
      { expiresIn: '2h' },
    );

    res.json({ mensaje: 'Login exitoso', token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al inicar sesion' });
  }
};
