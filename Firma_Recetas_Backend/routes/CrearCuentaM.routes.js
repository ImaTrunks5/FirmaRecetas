const express = require('express');
const router = express.Router();
// Importando instancia
const CrearCuentaMedicoController = require('../controllers/CrearCuentaM'); 

// Mapeo de URL
router.post('/registrar-medico', CrearCuentaMedicoController.registrar); 

module.exports = router;