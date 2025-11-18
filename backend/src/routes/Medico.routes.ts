import { Router } from 'express';
import {
  obtenerMedicoPorIdUsuario,
  obtenerMedicoBasicoPorIdUsuario,
} from '../controllers/Medico.controller';

const router = Router();

/**
 * @route   GET /api/medico/usuario/:id_usuario
 * @desc    Obtiene los datos completos del médico con información del usuario
 * @access  Privado (requiere autenticación)
 */
router.get('/usuario/:id_usuario', obtenerMedicoPorIdUsuario);

/**
 * @route   GET /api/medico/:id_usuario/basico
 * @desc    Obtiene solo los datos básicos del médico
 * @access  Privado (requiere autenticación)
 */
router.get('/:id_usuario/basico', obtenerMedicoBasicoPorIdUsuario);

export default router;
