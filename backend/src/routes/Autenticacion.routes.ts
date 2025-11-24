import { Router } from 'express';
import { iniciarSesion } from '../controllers/Autenticacion.controller';
import controladorActivacion from '../controllers/ActivarCuenta.controller'; 
import controladorActualizacion from '../controllers/ActualizarContraseña.controller'; 
import controladorRecuperaracion from '../controllers/RestablecerContraseña.controller';
import controladorVerificarRestablecimiento from '../controllers/VerificarRestablecimiento.controller';
import { verificarTokenRecuperacion } from '../middleware/auth.middleware';

const router = Router();

router.post('/iniciarSesion', iniciarSesion);
router.get('/activarCuenta/:token', controladorActivacion.activar.bind(controladorActivacion));
router.post('/actualizarPassword',verificarTokenRecuperacion,controladorActualizacion.actualizar.bind(controladorActualizacion));
router.post('/verificarRestablecimiento',verificarTokenRecuperacion,controladorVerificarRestablecimiento.verificar.bind(controladorVerificarRestablecimiento));
router.post('/recuperarCuenta', controladorRecuperaracion.solicitar.bind(controladorRecuperaracion));

export default router;