import { Router } from 'express';
import { iniciarSesion, registrarUsuario } from '../controllers/Autenticacion.controller';

const router = Router();
router.post('/registrarUsuario', registrarUsuario);
router.post('/iniciarSesion', iniciarSesion);

export default router;
