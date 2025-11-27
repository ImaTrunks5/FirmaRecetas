import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import 'dotenv/config';
import { connectDB } from './config/database';
import autenticacionRoutes from './routes/Autenticacion.routes';
import registrarRoutes from './routes/Registros.routes';
import recetasRoutes from './routes/Recetas.routes';
import EditarRoutes from './routes/Editar.routes';
import medicoRoutes from './routes/Medico.routes';
import pacienteRoutes from './routes/Paciente.routes';
import catalogoRoutes from './routes/Catalogo.routes';
import despachoRoutes from './routes/Despacho.routes';
import inventarioRoutes from './routes/Inventario.routes';
import ticketRoutes from './routes/Ticket.routes';
import recetasRoute from './routes/Recetas.routes';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors());
app.use(express.json());

// Rutas

app.use('/api', recetasRoute);

app.use('/autenticacion', autenticacionRoutes);
app.use('/registro', registrarRoutes);
app.use('/recetas', recetasRoutes);
app.use('/editar', EditarRoutes);
app.use('/medico', medicoRoutes);
app.use('/paciente', pacienteRoutes);
app.use('/catalogo', catalogoRoutes);
app.use('/despacho', despachoRoutes);
app.use('/inventario', inventarioRoutes);
app.use('/ticket', ticketRoutes);
// Inicio de servidor

app.listen(PORT, async () => {
  await connectDB();
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
