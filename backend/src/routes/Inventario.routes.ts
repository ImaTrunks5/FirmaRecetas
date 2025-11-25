import { Router } from 'express';
import RegistrarInventario from '../controllers/RegistrarInventario.controller';
import { verificarToken } from '../middleware/auth.middleware';

const router = Router();

router.post('/registrar',verificarToken,RegistrarInventario.registrar.bind(RegistrarInventario));

export default router;
