import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const DB_NAME = process.env.DB_NAME as string;
const DB_USER = process.env.DB_USER as string;
const DB_PASSWORD = process.env.DB_PASSWORD as string;
const DB_HOST = process.env.DB_HOST as string;

export const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
  host: DB_HOST,
  dialect: 'mysql',
  logging: false,
});

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('Conexion a MySQL exitosa.');
  } catch (error) {
    if (error instanceof Error) {
      console.error('Error en la conexión a MySQL:', error.message);
    } else {
      console.error('Error desconocido al conectar a MySQL:', error);
    }
  }
};

export { connectDB };
