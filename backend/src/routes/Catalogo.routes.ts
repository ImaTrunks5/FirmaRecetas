import { Router } from 'express';
import ConsultarCatalogo from '../controllers/ConsultarCatalogo.controller';
import { verificarToken } from '../middleware/auth.middleware';

const router = Router();

router.post('/consultar', verificarToken, ConsultarCatalogo.consultar.bind(ConsultarCatalogo));

export default router;
