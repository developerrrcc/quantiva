import pkg from 'pg'
import dotenv from 'dotenv'

dotenv.config();

const { Pool } = pkg;   

export const pool = new Pool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    max: 10 // Maximo de conexiones
});

pool.connect()
    .then(() => console.log('Conectado a PostgreSQL'))
    .catch(err => console.log('Error en la conexión', err))