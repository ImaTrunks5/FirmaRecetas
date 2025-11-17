import { Llaves } from "../models";
import argon2 from 'argon2';
import crypto from 'crypto';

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

function descifrarAESGCM(clave32B: Buffer, ciphertextBuffer: Buffer, iv: Buffer, tag: Buffer): Buffer {
    const descifrador = crypto.createDecipheriv('aes-256-gcm', clave32B, iv);
    descifrador.setAuthTag(tag);
    const datosClaro = Buffer.concat([descifrador.update(ciphertextBuffer), descifrador.final()]);
    return datosClaro; 
}


export async function generarDatosLlave(password_firma: string){
    const { llavePublicaPEM, llavePrivadaPEM } = generarParLlavesECC_P256();
    
    // Derivando clave de cifrado desde la contraseña de firma y cifrar privada
    const salt_kdf = crypto.randomBytes(LONG_SAL_KDF);
    const kek = await derivarKEK_Argon2id(password_firma, salt_kdf);
    const { iv, textoCifrado, etiqueta } = cifrarAESGCM(kek,Buffer.from(llavePrivadaPEM, 'utf8'));

    // Generando verificador de contraseña de firma
    const hash_contrasena_firma = await argon2.hash(password_firma, {
    type: argon2.argon2id,
    memoryCost: MEMORIA_KDF_KiB,
    timeCost: TIEMPO_KDF,
    parallelism: PARALELISMO_KDF,
    });

    return {
        llavePublicaPEM,
        salt_kdf,
        privKey_iv: iv,
        privKey_tag: etiqueta,
        privKey_ciphertext: textoCifrado.toString('hex'),
        hash_clave_firma: hash_contrasena_firma
    };
}

export async function descifrarLlavePrivada(password_firma: string, llave: Llaves): Promise<string> {
    const salBuffer = llave.salt_kdf;
    const kek = await derivarKEK_Argon2id(password_firma, salBuffer);
    const iv = llave.privKey_iv;
    const tag = llave.privKey_tag;
    const ciphertext = Buffer.from(llave.privKey_ciphertext, 'hex');

    try {
        const llavePrivadaBuffer = descifrarAESGCM(kek, ciphertext, iv, tag);
        return llavePrivadaBuffer.toString('utf8');
    } catch (e: unknown) {
        console.error("Error durante el descifrado: MAC mismatch o datos corruptos.", e);
        throw new Error("Contraseña de firma incorrecta o datos criptográficos corruptos.");
    }
}