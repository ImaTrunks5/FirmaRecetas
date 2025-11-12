import { Request, Response } from 'express';
import { sequelize } from '../config/database';
import bcrypt from 'bcryptjs';
import argon2 from 'argon2';
import crypto from 'crypto';
import { Usuario, Farmacia } from '../models';
import { enviarCorreoActivacion } from '../utils/email.util';

const ROL_POR_DEFECTO = 'F'; // Farmacia
const ESTATUS_POR_DEFECTO = 'P'; // Pendiente

// Parámetros KDF y AES-GCM
const MEMORIA_KDF_KiB = 64 * 1024;
const TIEMPO_KDF = 3;
const PARALELISMO_KDF = 1;
const LONG_IV_GCM = 12;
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

export class ControladorAuthFarmacia {
  async registrar(req: Request, res: Response) {
    const {
      email,
      password,
      razon_social,
      rfc,
      num_licencia,
      nom_resp_licencia,
      telefono,
      password_firma,
    } = req.body as {
      email: string;
      password: string;
      razon_social: string;
      rfc: string;
      num_licencia: string;
      nom_resp_licencia: string;
      telefono: string;
      password_firma: string;
    };

    if (
      !email ||
      !password ||
      !razon_social ||
      !rfc ||
      !num_licencia ||
      !nom_resp_licencia ||
      !telefono ||
      !password_firma
    ) {
      return res.status(400).json({ message: 'Falta algún dato obligatorio.' });
    }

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

      // Insertando en farmacia usando modelo
      await Farmacia.create(
        {
          id_usuario: usuario.id_usuario,
          razon_social,
          rfc,
          num_licencia_sanitaria: num_licencia,
          nombre_responsable_sanitario: nom_resp_licencia,
          telefono,
          llave_publica: llavePublicaPEM,
          salt_kdf: sal_kdf,
          privKey_iv: iv,
          privKey_tag: etiqueta,
          privKey_ciphertext: textoCifrado.toString('hex'),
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
      return res.status(201).json({ message: 'Registro de farmacia exitoso.' });
    } catch (error: unknown) {
      await tx.rollback();
      console.error('Error al registrar a la farmacia:', error);

      // Narrow the unknown error to an object that may contain DB-specific info
      const dbErr = error as { original?: { code?: string } };
      if (dbErr.original?.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: 'Dato ya existente.' });
      }
      return res.status(500).json({ message: 'Error interno del servidor.' });
    }
  }
}

export default new ControladorAuthFarmacia();
