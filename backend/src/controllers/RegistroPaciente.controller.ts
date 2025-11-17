import { Request, Response } from 'express';
import { sequelize } from '../config/database';
import { Paciente } from '../models';
import { CustomRequest } from '../middleware/auth.middleware';

export class ControladorAuthPaciente {
  async registrar(req: Request, res: Response) {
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
      !peso ||
      !estatura ||
      !alergias
    ) {
      return res.status(400).json({ message: 'Falta algún dato obligatorio.' });
    }

    const nombre_completo = `${nombre} ${ap_paterno} ${ap_materno}`.trim();

    const tx = await sequelize.transaction();
    try {

      // Insertando usuario usando modelo
      await Paciente.create(
        {
          nombre_completo,
          fecha_nacimiento,
          CURP,
          email,
          peso,
          estatura,
          alergias,  
        },
        { transaction: tx },
      );
       // Registrar relacion de medico - paciente
      await tx.commit();
      return res.status(201).json({ message: 'Registro de paciente exitoso.' });
    } catch (error: unknown) {
      await tx.rollback();
      console.error('Error al registrar al paciente:', error);

      // Narrow the unknown error to an object that may contain DB-specific info
      const dbErr = error as { original?: { code?: string } };
      if (dbErr.original?.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: 'Dato ya existente.' });
      }
      return res.status(500).json({ message: 'Error interno del servidor.' });
    }
  }
}

export default new ControladorAuthPaciente();
