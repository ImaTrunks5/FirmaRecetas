import { Router } from 'express';
import controladorAuth from '../controllers/RegistrarMedico.controller';
const router = Router();
// Pass the method reference as the handler. If using the instance method and "this" is needed,
// bind the instance to preserve context.
router.post('/registrarMedico', controladorAuth.registrar.bind(controladorAuth));

export default router;
