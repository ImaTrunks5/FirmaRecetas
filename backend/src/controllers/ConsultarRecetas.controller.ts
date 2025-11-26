import { Response } from 'express';
import { CustomRequest } from '../middleware/auth.middleware';
import { Paciente, Recetas } from '../models';

interface RecetaConPaciente {
  id_receta: number;
  folio: string;
  fecha_expedicion: Date;
  padecimiento: string;
  estado: string;
  paciente: {
    nombre_completo: string;
  };
}

export class ConsultarRecetas {
  async consultar(req: CustomRequest, res: Response) {
    if (!req.userData) {
      return res
        .status(401)
        .json({ message: 'Error de autenticación. Datos de usuario faltantes.' });
    }

    const id_medico = req.userData.entidad;

    try {
      const recetasConPacientes = await Recetas.findAll({
        attributes: ['id_receta', 'folio', 'fecha_expedicion', 'padecimiento', 'estado'],
        where: { id_medico },
        include: [
          {
            model: Paciente,
            as: 'paciente',
            attributes: ['nombre_completo'],
          },
        ],
        order: [['fecha_expedicion', 'DESC']],
      });

      if (recetasConPacientes.length === 0) {
        return res.status(200).json({
          message: 'No se encontraron recetas vinculadas a este médico.',
          recetas: [],
        });
      }

      const recetasFormateadas = recetasConPacientes.map((item) => {
        const receta = item.toJSON() as RecetaConPaciente;

        return {
          folio: receta.folio,
          fecha_expedicion: receta.fecha_expedicion,
          padecimiento: receta.padecimiento,
          nombre_paciente: receta.paciente?.nombre_completo || 'Desconocido', // Navegación segura
        };
      });

      return res.status(200).json({
        message: `Se encontraron ${recetasFormateadas.length} recetas vinculadas.`,
        recetas: recetasFormateadas,
      });
    } catch (error: unknown) {
      console.error('Error al consultar recetas y pacientes:', error);
      return res.status(500).json({ message: 'Error interno del servidor al consultar recetas.' });
    }
  }
}

export default new ConsultarRecetas();
