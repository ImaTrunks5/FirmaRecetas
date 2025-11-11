import { Router } from 'express';
import controladorAuth from '../controllers/RegistrarFarmacia.controller';
const router = Router();
// Pass the method reference as the handler. If using the instance method and "this" is needed,
// bind the instance to preserve context.
router.post('/registrarFarmacia', controladorAuth.registrar.bind(controladorAuth));

export default router;
