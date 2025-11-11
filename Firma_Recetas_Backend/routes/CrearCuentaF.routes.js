const express = require('express');
const router = express.Router();
// Importando instancia
const CrearCuentaFarmaciaController = require('../controllers/CrearCuentaF'); 

// Mapeo de URL
router.post('/registrar-farmacia', CrearCuentaFarmaciaController.registrar); 

module.exports = router;