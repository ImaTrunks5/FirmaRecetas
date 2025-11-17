import { Response } from 'express';
import { sequelize } from '../config/database';
import { Paciente, Vinculo } from '../models';
import { CustomRequest } from '../middleware/auth.middleware';

export class ControladorAuthPaciente {
  async registrar(req: CustomRequest, res: Response) {
    // 1. Verificar que venimos con token válido y que es médico
    if (!req.userData) {
      return res
        .status(401)
        .json({ message: 'Error de autenticación. Datos de usuario faltantes.' });
    }

    if (req.userData.rol !== 'M') {
      return res
        .status(403)
        .json({ message: 'Solo los médicos pueden registrar pacientes.' });
    }

    const id_medico = req.userData.entidad; // ← viene del token
    if (!id_medico) {
      return res
        .status(500)
        .json({ message: 'No se encontró la entidad médico en el token.' });
    }

    // 2. Datos del body
    const {
      nombre,
      ap_paterno,
      ap_materno,
      CURP,
      fecha_nacimiento,
      email,
      peso,
      estatura,
      alergias,
    } = req.body as {
      nombre: string;
      ap_paterno: string;
      ap_materno: string;
      fecha_nacimiento: Date;
      CURP: string;
      email: string;
      peso: number;
      estatura: number;
      alergias: string;
    };

    if (
      !nombre ||
      !ap_paterno ||
      !ap_materno ||
      !CURP ||
      !fecha_nacimiento ||
      !email ||
      peso == null ||
      estatura == null ||
      !alergias
    ) {
      return res.status(400).json({ message: 'Falta algún dato obligatorio.' });
    }

    const nombre_completo = `${nombre} ${ap_paterno} ${ap_materno}`.trim();

    // Si tu modelo de Paciente espera un Date:
    const fechaNacDate = new Date(fecha_nacimiento);

    const tx = await sequelize.transaction();
    try {
      // 3. Crear Paciente
      const paciente = await Paciente.create(
        {
          nombre_completo,
          fecha_nacimiento: fechaNacDate,
          CURP,
          email,
          peso,
          estatura,
          alergias,
        },
        { transaction: tx },
      );

      // 4. Crear vínculo médico-paciente
      await Vinculo.create(
        {
          id_paciente: paciente.id_paciente, // asegúrate que así se llama la PK en el modelo Paciente
          id_medico: id_medico,
        },
        { transaction: tx },
      );

      await tx.commit();
      return res
        .status(201)
        .json({ message: 'Registro de paciente exitoso.' });
    } catch (error: unknown) {
      await tx.rollback();
      console.error('Error al registrar al paciente:', error);

      const dbErr = error as { original?: { code?: string } };
      if (dbErr.original?.code === 'ER_DUP_ENTRY') {
        return res
          .status(409)
          .json({ message: 'Dato ya existente (paciente o vínculo duplicado).' });
      }

      return res
        .status(500)
        .json({ message: 'Error interno del servidor.' });
    }
  }
}

export default new ControladorAuthPaciente();
