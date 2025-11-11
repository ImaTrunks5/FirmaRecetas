const { sequelize } = require('../config/bd.config');
const bcrypt = require('bcryptjs');
const argon2 = require('argon2');
const crypto = require('crypto');

const ROL_POR_DEFECTO = 'F';      // Médico
const ESTATUS_POR_DEFECTO = 'P';  // Pendiente

// Parámetros
const MEMORIA_KDF_KiB = 64 * 1024;  // 64 MiB
const TIEMPO_KDF = 3;
const PARALELISMO_KDF = 1;
const LONG_IV_GCM = 12;             // Nonce GCM
const LONG_ETIQUETA_GCM = 16;       // Tag GCM
const LONG_SAL_KDF = 32;            // 32 bytes

function generarParLlavesECC_P256() {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ec', {
    namedCurve: 'prime256v1', // P-256
    publicKeyEncoding:  { type: 'spki',  format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
  return { llavePublicaPEM: publicKey, llavePrivadaPEM: privateKey };
}

async function derivarKEK_Argon2id(contrasena, salBuffer) {
  return argon2.hash(contrasena, {
    type: argon2.argon2id,
    memoryCost: MEMORIA_KDF_KiB,
    timeCost: TIEMPO_KDF,
    parallelism: PARALELISMO_KDF,
    salt: salBuffer,
    raw: true,
    hashLength: 32
  });
}

function cifrarAESGCM(clave32B, datosClaroBuffer) {
  const iv = crypto.randomBytes(LONG_IV_GCM);
  const cifrador = crypto.createCipheriv('aes-256-gcm', clave32B, iv);
  const textoCifrado = Buffer.concat([cifrador.update(datosClaroBuffer), cifrador.final()]);
  const etiqueta = cifrador.getAuthTag(); // 16B
  return { iv, textoCifrado, etiqueta };
}

class ControladorAuth {

  async registrar(req, res) {
    const {
      email,
      password,
      razon_social,
      rfc,
      num_licencia,
      nom_resp_licencia,
      telefono,
      password_firma
    } = req.body;

    if (!email || !password || !razon_social || !rfc || !num_licencia ||
        !nom_resp_licencia || !telefono || !password_firma) {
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
      const { iv, textoCifrado, etiqueta } =
        cifrarAESGCM(kek, Buffer.from(llavePrivadaPEM, 'utf8'));

      // Verificador de contraseña de firma
      const hash_contrasena_firma = await argon2.hash(password_firma, {
        type: argon2.argon2id,
        memoryCost: MEMORIA_KDF_KiB,
        timeCost: TIEMPO_KDF,
        parallelism: PARALELISMO_KDF
      });

      // Insertar usuario
      const sqlInsertUsuario = `
        INSERT INTO usuario (email, password, rol, estatus_cuenta)
        VALUES (:email, :password, :rol, :estatus);
      `;
      await sequelize.query(sqlInsertUsuario, {
        replacements: {
          email,
          password: hashAcceso,
          rol: ROL_POR_DEFECTO,
          estatus: ESTATUS_POR_DEFECTO
        },
        type: sequelize.QueryTypes.INSERT,
        transaction: tx
      });

      // Recuperando ID
      const [[{ id_usuario }]] = await sequelize.query(
        'SELECT LAST_INSERT_ID() AS id_usuario;',
        { transaction: tx }
      );

      // Insertando en farmacia
      const sqlInsertFarmacia = `
        INSERT INTO farmacia (
          id_usuario, razon_social, rfc, num_licencia_sanitaria, nombre_responsable_sanitario, telefono,
          llave_publica, salt_kdf, privkey_iv, privkey_tag, privkey_ciphertext, hash_clave_firma
        ) VALUES (
          :id_usuario, :razon_social, :rfc, :num_licencia, :nom_resp_licencia, :telefono,
          :llave_publica, :salt_kdf, :iv, :tag, :texto_cifrado, :hash_firma
        );
      `;
      await sequelize.query(sqlInsertFarmacia, {
        replacements: {
          id_usuario,
          razon_social,
          rfc,
          num_licencia,
          nom_resp_licencia,
          telefono,
          llave_publica: llavePublicaPEM,
          salt_kdf: sal_kdf.toString('hex'),
          iv: iv.toString('hex'),
          tag: etiqueta.toString('hex'),
          texto_cifrado: textoCifrado.toString('hex'),
          hash_firma: hash_contrasena_firma
        },
        type: sequelize.QueryTypes.INSERT,
        transaction: tx
      });

      await tx.commit();
      return res.status(201).json({ message: 'Registro de farmacia exitoso.' });

    } catch (error) {
      await tx.rollback();
      console.error('Error al registrar a la farmacia:', error);


      if (error.original && error.original.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: 'Dato ya existente.' });
      }
      return res.status(500).json({ message: 'Error interno del servidor.' });
    }
  }
}

module.exports = new ControladorAuth();
