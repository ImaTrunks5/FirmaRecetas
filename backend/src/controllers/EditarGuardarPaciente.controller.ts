import { Response } from 'express';
import { sequelize } from '../config/database';
import { Paciente, Vinculo } from '../models';
import { CustomRequest } from '../middleware/auth.middleware'; // Necesario para saber QUÉ médico está editando

export class EditarGuardarPaciente {
  async editar(req: CustomRequest, res: Response) {
    
    if (!req.userData || !req.userData.entidad) {
        return res.status(401).json({ message: 'No autorizado. Falta información de sesión.' });
    }
    const id_medico_logueado = req.userData.entidad;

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
      fecha_nacimiento: string;
      CURP: string;
      email: string;
      peso: number;
      estatura: number;
      alergias: string;
    };

    if (
      !id_paciente ||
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

    try {
        const esPacienteDeMedico = await Vinculo.findOne({
            where: {
                id_medico: id_medico_logueado,
                id_paciente: id_paciente
            }
        });

        if (!esPacienteDeMedico) {
            return res.status(403).json({ message: 'Acceso denegado: Este paciente no está vinculado a su cuenta.' });
        }

        const nombre_completo = `${nombre} ${ap_paterno} ${ap_materno || ''}`.trim();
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
                const pacienteExiste = await Paciente.findByPk(id_paciente, { transaction: tx });
                
                if (!pacienteExiste) {
                    await tx.rollback();
                    return res.status(404).json({ message: `Paciente no encontrado.` });
                }
                
                await tx.commit();
                return res.status(200).json({ message: 'Información guardada (No se detectaron cambios).' });
            }
            
            await tx.commit();
            return res.status(200).json({ 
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

                return res.status(409).json({ message: `Error: ${duplicateField} ya existe en el sistema.` });
            }

            throw error;
        }

    } catch (error) {
        return res.status(500).json({ message: 'Error interno del servidor.' });
    }
  }
}

export default new EditarGuardarPaciente();