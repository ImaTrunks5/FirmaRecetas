import { Router } from 'express';
import { verificarToken } from '../middleware/auth.middleware';
import GenerarReceta from '../controllers/GenerarReceta.controller';
import VerificarReceta from '../controllers/VerificarRecetas.controller';
import ConsultarRecetas from '../controllers/ConsultarRecetas.controller';
import ConsultarReceta from '../controllers/ConsultarReceta.controller';

const router = Router();

router.get('/verificar', VerificarReceta.verificar.bind(VerificarReceta));
router.post('/generar', verificarToken, GenerarReceta.registrarReceta.bind(GenerarReceta));
router.post('/consultar', verificarToken, ConsultarRecetas.consultar.bind(ConsultarRecetas));
router.get(
  '/consultar/receta/:folio',
  verificarToken,
  ConsultarReceta.consultar.bind(ConsultarReceta),
);
export default router;
