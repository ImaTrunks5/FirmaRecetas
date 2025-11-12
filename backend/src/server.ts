import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import 'dotenv/config';
import { connectDB } from './config/database';
import autenticacionRoutes from './routes/Autenticacion.routes';
import registrarMedicoRoutes from './routes/RegistrarMedico.routes';
import registrarFarmaciaRoutes from './routes/RegistrarFarmacia.routes';
import activarCuentaRoutes from './routes/Activacion.routes';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors());
app.use(express.json());

// Rutas
app.use('/api/autenticacion', autenticacionRoutes);
app.use('/api/test', registrarMedicoRoutes);
app.use('/api/test', registrarFarmaciaRoutes);
app.use('/api', activarCuentaRoutes);

// Inicio de servidor

app.listen(PORT, async () => {
  await connectDB();
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
