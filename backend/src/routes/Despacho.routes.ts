import { Router } from 'express';
import ConsultarDespacho from '../controllers/ConsultarDespachoMedicamentos.controller';
import RegistrarDespacho from '../controllers/RegistrarDespacho.controller';
import VerificarDespacho from '../controllers/VerificarDespacho.controller';
import { verificarToken } from '../middleware/auth.middleware';

const router = Router();

router.post('/consultar', verificarToken, ConsultarDespacho.consultar.bind(ConsultarDespacho));
router.post(
  '/registrar',
  verificarToken,
  RegistrarDespacho.registrarDespacho.bind(RegistrarDespacho),
);
router.get('/verificar', VerificarDespacho.verificar.bind(VerificarDespacho));

export default router;
