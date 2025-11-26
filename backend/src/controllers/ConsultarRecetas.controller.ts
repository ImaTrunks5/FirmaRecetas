import { Response } from 'express';
import { CustomRequest } from '../middleware/auth.middleware';
import { Paciente, Recetas, Medico } from '../models';

interface RecetaConRelaciones {
  id_receta: number;
  folio: string;
  fecha_expedicion: Date;
  padecimiento: string;
  estado: string;
  paciente?: {
    nombre_completo: string;
  };
  medico?: {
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

    const { rol, entidad } = req.userData;

    if (rol !== 'M' && rol !== 'P') {
      return res.status(403).json({
        message: 'Solo médicos o pacientes pueden consultar las recetas vinculadas.',
      });
    }

    const whereClause: { id_medico?: number; id_paciente?: number } = {};
    const include: any[] = [];

    if (rol === 'M') {
      whereClause.id_medico = entidad;

      include.push({
        model: Paciente,
        as: 'paciente',
        attributes: ['nombre_completo'],
      });
    }

    if (rol === 'P') {
      whereClause.id_paciente = entidad;

      include.push({
        model: Medico,
        as: 'medico',
        attributes: ['nombre_completo'],
      });
    }

    try {
      const recetasConRelaciones = await Recetas.findAll({
        attributes: ['id_receta', 'folio', 'fecha_expedicion', 'padecimiento', 'estado'],
        where: whereClause,
        include,
        order: [['fecha_expedicion', 'DESC']],
      });

      if (recetasConRelaciones.length === 0) {
        return res.status(200).json({
          message:
            rol === 'M'
              ? 'No se encontraron recetas vinculadas a este médico.'
              : 'No se encontraron recetas vinculadas a este paciente.',
          recetas: [],
        });
      }

      const recetasFormateadas = recetasConRelaciones.map((item) => {
        const receta = item.toJSON() as RecetaConRelaciones;

        if (rol === 'M') {
          return {
            folio: receta.folio,
            fecha_expedicion: receta.fecha_expedicion,
            padecimiento: receta.padecimiento,
            estado: receta.estado,
            nombre_paciente: receta.paciente?.nombre_completo || 'Desconocido',
          };
        }

        return {
          folio: receta.folio,
          fecha_expedicion: receta.fecha_expedicion,
          padecimiento: receta.padecimiento,
          estado: receta.estado,
          nombre_medico: receta.medico?.nombre_completo || 'Desconocido',
        };
      });

      return res.status(200).json({
        message: `Se encontraron ${recetasFormateadas.length} recetas vinculadas.`,
        recetas: recetasFormateadas,
      });
    } catch (error) {
      console.error('Error al consultar recetas:', error);
      return res.status(500).json({ message: 'Error interno del servidor al consultar recetas.' });
    }
  }
}

export default new ConsultarRecetas();
