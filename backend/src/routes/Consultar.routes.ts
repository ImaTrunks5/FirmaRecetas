import { Router } from 'express';
import { verificarToken } from '../middleware/auth.middleware';
import ConsultarPaciente from '../controllers/ConsultarPacientes.controller';
import ConsultarDespacho from '../controllers/ConsultarDespacho.controller';

const router = Router();

router.post('/paciente',verificarToken,ConsultarPaciente.consultar.bind(ConsultarPaciente));
router.post('/despacho', ConsultarDespacho.consultar.bind(ConsultarDespacho));


export default router;
