import { Router } from 'express';
import RegistrarMedico from '../controllers/RegistrarMedico.controller';
import RegistrarFarmacia from '../controllers/RegistrarFarmacia.controller';
import RegistrarPaciente from '../controllers/RegistrarPaciente.controller';

const router = Router();

router.post('/registrarMedico', RegistrarMedico.registrar.bind(RegistrarMedico));
router.post('/registrarFarmacia', RegistrarFarmacia.registrar.bind(RegistrarFarmacia));
router.post('/registrarPaciente', RegistrarPaciente.registrar.bind(RegistrarPaciente));

export default router;
