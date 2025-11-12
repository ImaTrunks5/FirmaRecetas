import { Request, Response } from 'express';
import { sequelize } from '../config/database';
import bcrypt from 'bcryptjs';
import argon2 from 'argon2';
import crypto from 'crypto';
import { Usuario, Medico } from '../models';
import { enviarCorreoActivacion } from '../utils/email.util';
const ROL_POR_DEFECTO = 'M'; // Médico
const ESTATUS_POR_DEFECTO = 'P'; // Pendiente

// Parámetros KDF y AES-GCM
const MEMORIA_KDF_KiB = 64 * 1024;
const TIEMPO_KDF = 3;
const PARALELISMO_KDF = 1;
const LONG_IV_GCM = 12;
// const LONG_ETIQUETA_GCM = 16;
const LONG_SAL_KDF = 32;

function generarParLlavesECC_P256() {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ec', {
    namedCurve: 'prime256v1',
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
  return { llavePublicaPEM: publicKey, llavePrivadaPEM: privateKey };
}

async function derivarKEK_Argon2id(contrasena: string, salBuffer: Buffer): Promise<Buffer> {
  return argon2.hash(contrasena, {
    type: argon2.argon2id,
    memoryCost: MEMORIA_KDF_KiB,
    timeCost: TIEMPO_KDF,
    parallelism: PARALELISMO_KDF,
    salt: salBuffer,
    raw: true,
    hashLength: 32,
  });
}

function cifrarAESGCM(clave32B: Buffer, datosClaroBuffer: Buffer) {
  const iv = crypto.randomBytes(LONG_IV_GCM);
  const cifrador = crypto.createCipheriv('aes-256-gcm', clave32B, iv);
  const textoCifrado = Buffer.concat([cifrador.update(datosClaroBuffer), cifrador.final()]);
  const etiqueta = cifrador.getAuthTag();
  return { iv, textoCifrado, etiqueta };
}

export class ControladorAuth {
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

      // Generando llaves ECC
      const { llavePublicaPEM, llavePrivadaPEM } = generarParLlavesECC_P256();

      // Derivando clave de cifrado desde la contraseña de firma y cifrar privada
      const sal_kdf = crypto.randomBytes(LONG_SAL_KDF);
      const kek = await derivarKEK_Argon2id(password_firma, sal_kdf);
      const { iv, textoCifrado, etiqueta } = cifrarAESGCM(
        kek,
        Buffer.from(llavePrivadaPEM, 'utf8'),
      );

      // Verificador de contraseña de firma
      const hash_contrasena_firma = await argon2.hash(password_firma, {
        type: argon2.argon2id,
        memoryCost: MEMORIA_KDF_KiB,
        timeCost: TIEMPO_KDF,
        parallelism: PARALELISMO_KDF,
      });

      // Insertar usuario usando modelo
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
          telefono,
          llave_publica: llavePublicaPEM,
          salt_kdf: sal_kdf, // Buffer -> se guarda como BLOB
          privKey_iv: iv, // Buffer -> BLOB
          privKey_tag: etiqueta, // Buffer -> BLOB
          privKey_ciphertext: textoCifrado.toString('hex'), // ahora string seguro
          hash_clave_firma: hash_contrasena_firma,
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

export default new ControladorAuth();
