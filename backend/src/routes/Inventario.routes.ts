import { Router } from 'express';
import RegistrarInventario from '../controllers/RegistrarInventario.controller';
import ActualizarInventario from '../controllers/EditarInventario.controllet';
import { verificarToken } from '../middleware/auth.middleware';
import ConsultarInventarioController from '../controllers/ConsultarInventario.controller';

const router = Router();

router.post('/registrar', verificarToken, RegistrarInventario.registrar.bind(RegistrarInventario));
router.post(
  '/actualizar',
  verificarToken,
  ActualizarInventario.actualizar.bind(ActualizarInventario),
);
router.get(
  '/consultar/:id_farmacia',
  verificarToken,
  ConsultarInventarioController.consultarPorFarmacia.bind(ConsultarInventarioController),
);
export default router;
