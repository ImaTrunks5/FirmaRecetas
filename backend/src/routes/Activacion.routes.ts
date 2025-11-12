import { Router } from 'express';
import controladorActivacion from '../controllers/ActivarCuenta.controller'; 

const router = Router();
router.get('/activarCuenta/:token', controladorActivacion.activar.bind(controladorActivacion));

export default router;