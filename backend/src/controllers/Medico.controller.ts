import { Request, Response } from 'express';
import { Medico } from '../models/Medico.model';
import { Usuario } from '../models/Usuario.model';

/**
 * GET /api/medico/usuario/:id_usuario
 * Obtiene los datos completos del médico proporcionando el id del usuario
 */
export const obtenerMedicoPorIdUsuario = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id_usuario } = req.params;

    // Validar que se proporcione el id_usuario
    if (!id_usuario) {
      res.status(400).json({
        success: false,
        message: 'El id_usuario es requerido',
      });
      return;
    }

    // Buscar el médico por id_usuario e incluir datos del usuario
    const medico = await Medico.findOne({
      where: { id_usuario },
      include: [
        {
          model: Usuario,
          as: 'usuario',
          attributes: ['id_usuario', 'email', 'rol', 'estatus_cuenta'],
        },
      ],
    });

    // Verificar si el médico existe
    if (!medico) {
      res.status(404).json({
        success: false,
        message: 'No se encontró un médico asociado a este usuario',
      });
      return;
    }

    // Respuesta exitosa
    res.status(200).json({
      success: true,
      data: medico,
    });
  } catch (error) {
    console.error('Error al obtener datos del médico:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error instanceof Error ? error.message : 'Error desconocido',
    });
  }
};

/**
 * GET /api/medico/:id_usuario/basico
 * Obtiene solo los datos básicos del médico (sin incluir datos del usuario)
 */
export const obtenerMedicoBasicoPorIdUsuario = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { id_usuario } = req.params;

    if (!id_usuario) {
      res.status(400).json({
        success: false,
        message: 'El id_usuario es requerido',
      });
      return;
    }

    const medico = await Medico.findOne({
      where: { id_usuario },
      attributes: [
        'id_medico',
        'id_usuario',
        'nombre_completo',
        'cedula_profesional',
        'rfc',
        'telefono',
      ],
    });

    if (!medico) {
      res.status(404).json({
        success: false,
        message: 'No se encontró un médico asociado a este usuario',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: medico,
    });
  } catch (error) {
    console.error('Error al obtener datos básicos del médico:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error instanceof Error ? error.message : 'Error desconocido',
    });
  }
};
