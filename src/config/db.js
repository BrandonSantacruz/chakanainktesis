import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

// Configuración de SSL: si estamos en producción, en Supabase/Neon o si DB_SSL es 'true'
const isCloudDatabase = Boolean(
    process.env.DATABASE_URL?.includes('supabase.com') ||
    process.env.DATABASE_URL?.includes('neon.tech') ||
    process.env.DB_SSL === 'true'
);

const poolConfig = process.env.DATABASE_URL
    ? {
          connectionString: process.env.DATABASE_URL,
          ssl: isCloudDatabase ? { rejectUnauthorized: false } : false,
      }
    : {
          host: process.env.DB_HOST || 'localhost',
          port: Number(process.env.DB_PORT) || 5432,
          database: process.env.DB_NAME || 'chakanaink',
          user: process.env.DB_USER || 'postgres',
          password: process.env.DB_PASSWORD || 'postgres',
          ssl: isCloudDatabase ? { rejectUnauthorized: false } : false,
      };

export const pool = new Pool({
    ...poolConfig,
    max: 20, // Máximo de conexiones concurrentes
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
});

pool.on('error', (err) => {
    console.error('❌ Error inesperado en el pool de PostgreSQL:', err.message);
});

/**
 * Ejecuta una consulta SQL en el pool
 * @param {string} text - Consulta SQL parametrizada
 * @param {Array} params - Parámetros de la consulta
 * @returns {Promise<pg.QueryResult>}
 */
export const query = (text, params) => pool.query(text, params);

/**
 * Verifica la conectividad con la base de datos
 */
export const testConnection = async () => {
    try {
        const res = await pool.query('SELECT NOW() as current_time, current_database() as database');
        console.log(`✅ Conexión exitosa a PostgreSQL (${res.rows[0].database}) a las: ${res.rows[0].current_time}`);
    } catch (error) {
        console.error('❌ Error de conexión a la base de datos PostgreSQL:', error.message);
    }
};

