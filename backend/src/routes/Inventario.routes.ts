import { Router } from 'express';
import RegistrarInventario from '../controllers/RegistrarInventario.controller';
import ConsultarInventario from '../controllers/ConsultarInventario.controller';
import { verificarToken } from '../middleware/auth.middleware';

const router = Router();

router.post('/registrar', verificarToken, RegistrarInventario.registrar.bind(RegistrarInventario));
router.get(
  '/consultar/:id_farmacia',
  verificarToken,
  ConsultarInventario.consultarPorFarmacia.bind(ConsultarInventario),
);

export default router;
