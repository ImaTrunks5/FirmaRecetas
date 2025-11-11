const { Sequelize } = require('sequelize');

// Inicializa la conexión usando variables de entorno
// La instancia 'sequelize' es tu puente de comunicación con la DB.
const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        dialect: 'mysql',
        logging: false,
    }
);

const connectDB = async () => {
    try {
        await sequelize.authenticate();
        console.log('Conexión a MySQL exitosa.');
        
    } catch (error) {
        console.error('Error en la conexión a MySQL:', error.message);
        // Detiene la aplicación si no puede acceder a la base de datos
        process.exit(1); 
    }
};

// Exportamos la instancia de sequelize (para usar en los Modelos y SQL puro) 
// y la función de conexión (para usar en server.js)
module.exports = { sequelize, connectDB };