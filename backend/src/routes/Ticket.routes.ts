import { Router } from 'express';
import { verificarToken } from '../middleware/auth.middleware';
import ConsultarTickets from '../controllers/ConsultarTickets.controller';
import ConsultarTicket from '../controllers/ConsultarTicket.controller';

const router = Router();

router.post('/consultar', verificarToken, ConsultarTickets.consultar.bind(ConsultarTickets));
router.get('/consultar/:folio', verificarToken, ConsultarTicket.consultar.bind(ConsultarTicket));
export default router;
