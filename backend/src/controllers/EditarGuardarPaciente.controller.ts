import { Request, Response } from 'express';
import { sequelize } from '../config/database';
import { Paciente, Vinculo } from '../models';

export class EditarGuardarPaciente {
  async editar(req: Request, res: Response) {
    const {
      id_paciente,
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
      id_paciente: number;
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
      !id_paciente ||
      !nombre ||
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
    const fechaNacDate = new Date(fecha_nacimiento);

    const datosPaciente = {
        nombre_completo,
        fecha_nacimiento: fechaNacDate,
        CURP,
        email,
        peso,
        estatura,
        alergias,
    };

    const tx = await sequelize.transaction();
    try {
      const [filasActualizadas] = await Paciente.update(
          datosPaciente,
          {
              where: { id_paciente },
              transaction: tx,
          }
      );
  
      if (filasActualizadas === 0) {
          await tx.rollback();
          // Puede ser que el paciente no exista, o que los datos enviados sean idénticos
          return res.status(404).json({ message: `Paciente con ID ${id_paciente} no encontrado o sin cambios.` });
      }
      
      await tx.commit();
      return res
        .status(200)
        .json({ 
            message: 'Datos del paciente actualizados con éxito.'
        });
    } catch (error: unknown) {
        await tx.rollback();
        console.error('Error al editar el paciente:', error);

        const dbErr = error as { original?: { code?: string, sqlMessage?: string } };
        
        if (dbErr.original?.code === 'ER_DUP_ENTRY') {
            let duplicateField = 'Dato';
            if (dbErr.original.sqlMessage?.includes('CURP')) duplicateField = 'CURP';
            if (dbErr.original.sqlMessage?.includes('email')) duplicateField = 'Email';

            return res
                .status(409)
                .json({ message: `Error: ${duplicateField} ya existente en otro paciente.` });
        }

        return res
            .status(500)
            .json({ message: 'Error interno del servidor.' });
    }
  }
}

export default new EditarGuardarPaciente();
