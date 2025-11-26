import { Response } from 'express';
import { sequelize } from '../config/database';
import { Vinculo } from '../models';
import { CustomRequest } from '../middleware/auth.middleware';

export class ControladorVinculos {
  async vincular(req: CustomRequest, res: Response) {
    if (!req.userData) {
      return res.status(401).json({ message: 'No autorizado. Datos de usuario faltantes.' });
    }

    if (req.userData.rol !== 'M') {
      return res.status(403).json({ message: 'Solo los médicos pueden vincular pacientes.' });
    }

    const id_medico = req.userData.entidad;
    if (!id_medico) {
      return res.status(500).json({ message: 'Error en token: No se encontró ID del médico.' });
    }

    const { id_paciente } = req.body as { id_paciente: number };

    if (!id_paciente) {
      return res.status(400).json({ message: 'Falta el ID del paciente.' });
    }

    const tx = await sequelize.transaction();

    try {
      await Vinculo.create(
        {
          id_medico,
          id_paciente,
        },
        { transaction: tx },
      );

      await tx.commit();
      return res.status(201).json({ message: 'Paciente vinculado exitosamente.' });
    } catch (error: unknown) {
      await tx.rollback();
      console.error('Error al crear vínculo:', error);

      const dbErr = error as { original?: { code?: string } };
      const errorCode = dbErr.original?.code;

      if (errorCode === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: 'Este paciente ya está vinculado al medico.' });
      }

      return res.status(500).json({ message: 'Error interno del servidor.' });
    }
  }
}

export default new ControladorVinculos();
