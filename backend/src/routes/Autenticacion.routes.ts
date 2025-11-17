import { Router } from 'express';
import { iniciarSesion } from '../controllers/Autenticacion.controller';
import controladorActivacion from '../controllers/ActivarCuenta.controller'; 

const router = Router();
router.post('/iniciarSesion', iniciarSesion);
router.get('/activarCuenta/:token', controladorActivacion.activar.bind(controladorActivacion));

export default router;