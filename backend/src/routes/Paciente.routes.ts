import { Router } from 'express';
import { verificarToken } from '../middleware/auth.middleware';
import ConsultarPacientes from '../controllers/ConsultarPacientes.controller';
import EditarPaciente from '../controllers/EditarGuardarPaciente.controller';
import ObtenerPaciente from '../controllers/ObtenerPacientes.controller';

const router = Router();

router.post('/consultar', verificarToken, ConsultarPacientes.consultar.bind(ConsultarPacientes));
router.post('/editar', verificarToken, EditarPaciente.editar.bind(EditarPaciente));
router.post('/obtener', ObtenerPaciente.consultar.bind(ObtenerPaciente));

export default router;
