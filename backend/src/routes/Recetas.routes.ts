import { Router } from 'express';
import { verificarToken } from '../middleware/auth.middleware';
import GenerarReceta from '../controllers/GenerarReceta.controller';
import VerificarReceta from '../controllers/VerificarRecetas.controller';
const router = Router();

//router.post('/generarReceta', GenerarReceta.registrarReceta.bind(GenerarReceta));
router.get('/verificar', VerificarReceta.verificar.bind(VerificarReceta));
router.post('/generarReceta',verificarToken,GenerarReceta.registrarReceta.bind(GenerarReceta)
);

export default router;
