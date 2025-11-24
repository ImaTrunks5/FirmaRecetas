import { Router } from 'express';
import ConsultarCatalogo from '../controllers/ConsultarCatalogo.controller';

const router = Router();

router.post('/consultar',ConsultarCatalogo.consultar.bind(ConsultarCatalogo));

export default router;
