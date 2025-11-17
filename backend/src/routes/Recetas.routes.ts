import { Router } from 'express';
import GenerarReceta from '../controllers/GenerarReceta.controller';
import VerificarReceta from '../controllers/VerificarRecetas.controller';
const router = Router();

router.post('/generarReceta', GenerarReceta.registrarReceta.bind(GenerarReceta));
router.get('/verificar', VerificarReceta.verificar.bind(VerificarReceta));

export default router;
