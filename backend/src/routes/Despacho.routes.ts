import { Router } from 'express';
import ConsultarDespacho from '../controllers/ConsultarDespacho.controller';

const router = Router();

router.post('/consultar', ConsultarDespacho.consultar.bind(ConsultarDespacho));


export default router;
