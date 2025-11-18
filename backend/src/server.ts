import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import 'dotenv/config';
import { connectDB } from './config/database';
import autenticacionRoutes from './routes/Autenticacion.routes';
import registrarRoutes from './routes/Registros.routes';
import recetasRoutes from './routes/Recetas.routes';
import consultarRoutes from './routes/Consultar.routes';
import EditarRoutes from './routes/Editar.routes';
import medicoRoutes from './routes/Medico.routes';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors());
app.use(express.json());

// Rutas
app.use('/autenticacion', autenticacionRoutes);
app.use('/registro', registrarRoutes);
app.use('/recetas', recetasRoutes);
app.use('/consultar', consultarRoutes);
app.use('/editar', EditarRoutes);
app.use('/medico', medicoRoutes);
// Inicio de servidor

app.listen(PORT, async () => {
  await connectDB();
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
