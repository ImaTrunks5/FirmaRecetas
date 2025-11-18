import { Router } from 'express';
import EditarGuardarPaciente from '../controllers/EditarGuardarPaciente.controller';

const router = Router();

router.post('/editarPaciente', EditarGuardarPaciente.editar.bind(EditarGuardarPaciente));

export default router;
