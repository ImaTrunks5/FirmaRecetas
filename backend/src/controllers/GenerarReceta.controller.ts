import { Response } from 'express';
import { sequelize } from '../config/database';
import { Firmar, generarJSON, generarQRrecetas } from '../utils/firmaDigital.util';
import { Llaves, Recetas, Medicamentos, Catalogo, Medico, Paciente, Usuario } from '../models';
import { descifrarLlavePrivada } from '../utils/llaves.util';
import { CustomRequest } from '../middleware/auth.middleware';
import crypto from 'crypto';
import { generarPDFReceta } from '../utils/recetaPDF.util';
import { enviarCorreoRecetaMedica } from '../utils/email.util';

const ESTADO_POR_DEFECTO = 'VI';
const ESTATUS_POR_DEFECTO = 'NS';

// 👇 Para que TS sepa que el médico viene con "usuario.email"
interface MedicoConUsuario {
  nombre_completo: string;
  cedula_profesional: string;
  telefono: string;
  usuario?: {
    email: string;
  };
}

export class GenerarReceta {
  async registrarReceta(req: CustomRequest, res: Response) {
    if (!req.userData) {
      return res.status(401).json({ message: 'Error de autenticación.' });
    }

    const id_medico = req.userData.entidad;
    const id_usuario = req.userData.id;

    const {
      id_paciente,
      padecimiento,
      medicamentos,
      temperatura,
      presion,
      oxigenacion,
      password_firma,
    } = req.body as {
      id_paciente: number;
      padecimiento: string;
      medicamentos: Array<{
        id_producto: number;
        especificaciones: string;
        cantidad: number;
      }>;
      temperatura: number;
      presion: number;
      oxigenacion: number;
      password_firma: string;
    };

    if (
      !id_paciente ||
      !padecimiento ||
      !password_firma ||
      !medicamentos ||
      medicamentos.length === 0
    ) {
      return res.status(400).json({ message: 'Falta algún dato obligatorio.' });
    }

    const tx = await sequelize.transaction();

    try {
      // 1) Validar que todos los id_producto existan en el catálogo
      const idsProductos = medicamentos.map((m) => m.id_producto);

      const productosCatalogo = await Catalogo.findAll({
        where: { id_producto: idsProductos },
        transaction: tx,
      });

      if (productosCatalogo.length !== idsProductos.length) {
        await tx.rollback();
        return res
          .status(400)
          .json({ message: 'Uno o más medicamentos no existen en el catálogo.' });
      }

      const medicamentos_a_firmar = medicamentos
        .map((itemInput) => {
          const productoDB = productosCatalogo.find((p) => p.id_producto === itemInput.id_producto);
          return {
            nombre_medicamento: productoDB?.nombre_medicamento || 'Desconocido',
            especificaciones: itemInput.especificaciones,
            cantidad: itemInput.cantidad,
            id_producto: itemInput.id_producto,
          };
        })
        .sort((a, b) => a.nombre_medicamento.localeCompare(b.nombre_medicamento));

      // 2) Preparar datos de la receta para firmar
      const fecha = new Date();
      fecha.setMilliseconds(0);
      const fecha_expedicion = fecha.toISOString();
      const folio = crypto.randomUUID();

      const datosAFirmar = {
        folio,
        fecha_expedicion,
        id_medico,
        id_paciente,
        padecimiento,
        temperatura: temperatura || null,
        presion: presion || null,
        oxigenacion: oxigenacion || null,
        medicamentos: medicamentos_a_firmar.map((m) => ({
          nombre_medicamento: m.nombre_medicamento,
          especificaciones: m.especificaciones,
          cantidad: m.cantidad,
        })),
      };

      const datosJSON = generarJSON(datosAFirmar);

      // 3) Obtener y descifrar llave del médico
      const llaveMedico = await Llaves.findOne({
        where: { id_usuario },
        transaction: tx,
      });

      if (!llaveMedico) {
        await tx.rollback();
        return res.status(404).json({ message: 'No tienes una llave digital configurada.' });
      }

      let llavePrivadaPEM = '';
      try {
        llavePrivadaPEM = await descifrarLlavePrivada(password_firma, llaveMedico);
      } catch (error) {
        await tx.rollback();
        console.log('Error ', error);
        return res.status(401).json({ message: 'Contraseña de firma incorrecta.' });
      }

      const firma_digital = Firmar(llavePrivadaPEM, datosJSON);
      const hashFirma = crypto.createHash('sha256').update(firma_digital, 'utf8').digest('hex');

      // 4) Guardar receta
      const receta = await Recetas.create(
        {
          folio,
          fecha_expedicion,
          id_medico,
          id_paciente,
          padecimiento,
          temperatura,
          presion,
          oxigenacion,
          firma_digital,
          estado: ESTADO_POR_DEFECTO,
        },
        { transaction: tx },
      );

      // 5) Guardar medicamentos de la receta
      const medicamentosInsert = medicamentos_a_firmar.map((m) => ({
        id_receta: receta.id_receta,
        id_producto: m.id_producto,
        especificaciones: m.especificaciones,
        cantidad: m.cantidad,
        estatus: ESTATUS_POR_DEFECTO,
      }));

      await Medicamentos.bulkCreate(medicamentosInsert, { transaction: tx });

      // 6) Generar QR
      const codigoQR = await generarQRrecetas(folio);

      // 7) Traer datos de paciente y médico para el PDF
      const pacienteDB = await Paciente.findByPk(id_paciente, {
        attributes: [
          'nombre_completo',
          'fecha_nacimiento',
          'peso',
          'estatura',
          'alergias',
          'email',
        ],
      });

      const medicoDB = await Medico.findByPk(id_medico, {
        attributes: ['nombre_completo', 'cedula_profesional', 'telefono'],
        include: [
          {
            model: Usuario,
            as: 'usuario',
            attributes: ['email'],
          },
        ],
      });

      const medicoPlano = medicoDB ? (medicoDB.get({ plain: true }) as MedicoConUsuario) : null;

      const edad = calcularEdad(pacienteDB?.fecha_nacimiento ?? new Date());

      const datosPDF = {
        folio,
        fecha: fecha.toLocaleDateString(),
        medico: {
          nombre: medicoPlano?.nombre_completo || 'Médico',
          cedula: medicoPlano?.cedula_profesional || 'N/D',
          correo: medicoPlano?.usuario?.email || 'N/D',
          telefono: medicoPlano?.telefono || 'N/D',
        },
        paciente: {
          nombre: pacienteDB?.nombre_completo || 'Paciente',
          edad: `${edad} años`,
          peso: pacienteDB ? `${pacienteDB.peso} kg` : '',
          estatura: pacienteDB ? `${pacienteDB.estatura} cm` : '',
          alergias: pacienteDB?.alergias || '',
        },
        padecimiento,
        hash_firma: hashFirma,
        medicamentos: medicamentos_a_firmar.map((m) => ({
          nombre_medicamento: m.nombre_medicamento,
          especificaciones: m.especificaciones,
          cantidad: m.cantidad,
        })),
      };

      const qrBase64 =
        typeof codigoQR === 'string' ? codigoQR.replace(/^data:image\/png;base64,/, '') : undefined;

      const pdf = await generarPDFReceta(datosPDF, qrBase64);

      await tx.commit();

      try {
        if (pacienteDB?.email) {
          await enviarCorreoRecetaMedica({
            para: pacienteDB.email,
            nombrePaciente: pacienteDB.nombre_completo,
            folio,
            pdfReceta: pdf,
          });
        } else {
          console.warn('El paciente no tiene email registrado, no se envió el correo de receta.');
        }
      } catch (correoError) {
        console.error('Receta generada, pero falló el envío de correo:', correoError);
      }

      return res.status(201).json({
        message: 'Receta firmada y registrada exitosamente.',
        folio,
        qr: codigoQR,
      });
    } catch (error: unknown) {
      await tx.rollback();
      console.error('Error al registrar la receta:', error);
      return res.status(500).json({ message: 'Error interno del servidor.' });
    }
  }
}

function calcularEdad(fechaNacimiento: string | Date): number {
  const hoy = new Date();
  const nacimiento = new Date(fechaNacimiento);
  let edad = hoy.getFullYear() - nacimiento.getFullYear();
  const m = hoy.getMonth() - nacimiento.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < nacimiento.getDate())) {
    edad--;
  }
  return edad;
}

export default new GenerarReceta();
