import { Request, Response } from 'express';
import { sequelize } from '../config/database';
import bcrypt from 'bcryptjs';
import { Usuario, Medico, Llaves } from '../models';
import { enviarCorreoActivacion } from '../utils/email.util';
import { generarDatosLlave } from '../utils/llaves.util';

const ROL_POR_DEFECTO = 'M'; // Médico
const ESTATUS_POR_DEFECTO = 'I'; // Inactivo

export class ControladorAuthMedico {
  async registrar(req: Request, res: Response) {
    const { email, password, nombre, a_paterno, a_materno, cedula, rfc, telefono, password_firma } =
      req.body as {
        email: string;
        password: string;
        nombre: string;
        a_paterno: string;
        a_materno: string;
        cedula: string;
        rfc: string;
        telefono: string;
        password_firma: string;
      };

    if (
      !email ||
      !password ||
      !nombre ||
      !a_paterno ||
      !a_materno ||
      !cedula ||
      !rfc ||
      !telefono ||
      !password_firma
    ) {
      return res.status(400).json({ message: 'Falta algún dato obligatorio.' });
    }

    const nombre_completo = `${nombre} ${a_paterno} ${a_materno}`.trim();

    const tx = await sequelize.transaction();
    try {
      // Hasheando contraseña de acceso
      const hashAcceso = await bcrypt.hash(password, 12);

      // Insertando usuario usando modelo
      const usuario = await Usuario.create(
        {
          email,
          password: hashAcceso,
          rol: ROL_POR_DEFECTO,
          estatus_cuenta: ESTATUS_POR_DEFECTO,
        },
        { transaction: tx },
      );

      // Insertando en médico usando modelo
      await Medico.create(
        {
          id_usuario: usuario.id_usuario,
          nombre_completo,
          cedula_profesional: cedula,
          rfc,
          telefono
        },
        { transaction: tx },
      );

      const datosLlave = await generarDatosLlave(password_firma);

      await Llaves.create(
        {
            id_usuario: usuario.id_usuario,
            llave_publica: datosLlave.llavePublicaPEM,
            salt_kdf: datosLlave.salt_kdf,
            privkey_iv: datosLlave.privkey_iv,
            privkey_tag: datosLlave.privkey_tag,
            privkey_ciphertext: datosLlave.privkey_ciphertext,
            hash_clave_firma: datosLlave.hash_clave_firma,
        },
        { transaction: tx },
    );

      try {
          await enviarCorreoActivacion(usuario);
      } catch (emailError) {
          console.error('Registro exitoso, pero el correo de activación no pudo ser enviado:', emailError);
      }

      await tx.commit();
      return res.status(201).json({ message: 'Registro de médico exitoso.' });
    } catch (error: unknown) {
      await tx.rollback();
      console.error('Error al registrar médico:', error);

      // Narrow the unknown error to an object that may contain DB-specific info
      const dbErr = error as { original?: { code?: string } };
      if (dbErr.original?.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: 'Dato ya existente.' });
      }
      return res.status(500).json({ message: 'Error interno del servidor.', error });
    }
  }
}

export default new ControladorAuthMedico();
