require('dotenv').config(); 
const { connectDB } = require('./config/bd.config');
const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 3001; 
app.use(express.json()); 
app.use(cors()); 

// Rutas
const medicoRoutes = require('./routes/CrearCuentaM.routes');
const farmaciaRoutes = require('./routes/CrearCuentaF.routes');
app.use('/api/auth', medicoRoutes); 
app.use('/api/auth', farmaciaRoutes);

// Ruta base
app.get('/', (req, res) => {
  res.status(200).send('Servidor de Recetas funcionando correctamente');
});

// Iniciar servidor
async function startServer() {
    await connectDB();
    app.listen(PORT, () => {
        console.log(`Servidor Express escuchando en http://localhost:${PORT}`);
    });
}

startServer();
