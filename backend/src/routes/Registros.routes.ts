import { Router } from 'express';
import { verificarToken } from '../middleware/auth.middleware';
import RegistrarMedico from '../controllers/RegistrarMedico.controller';
import RegistrarFarmacia from '../controllers/RegistrarFarmacia.controller';
import RegistrarPaciente from '../controllers/RegistroPaciente.controller';
import RegistrarDespacho from '../controllers/RegistrarDespacho.controller';

const router = Router();

router.post('/registrarMedico', RegistrarMedico.registrar.bind(RegistrarMedico));
router.post('/registrarFarmacia', RegistrarFarmacia.registrar.bind(RegistrarFarmacia));
router.post('/registrarPaciente',verificarToken,RegistrarPaciente.registrar.bind(RegistrarPaciente));
router.post('/registrarDespacho',verificarToken,RegistrarDespacho.registrarDespacho.bind(RegistrarDespacho));

export default router;
