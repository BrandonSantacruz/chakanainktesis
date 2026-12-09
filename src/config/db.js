import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();
dotenv.config({ path: new URL('../../backend/.env', import.meta.url) });

const { Pool } = pg;

// Neon requiere TLS aunque DATABASE_URL no incluya sslmode.
const databaseHost = (() => {
    try { return new URL(process.env.DATABASE_URL).hostname; } catch { return ''; }
})();
const isNeonDatabase = /(^|\.)neon\.tech$/i.test(databaseHost);
const sslConfig = !isNeonDatabase && process.env.DB_SSL === 'false'
    ? false
    : (process.env.DB_SSL === 'true' || isNeonDatabase
        ? { rejectUnauthorized: false }
        : false);

const poolConfig = process.env.DATABASE_URL
    ? {
          connectionString: process.env.DATABASE_URL,
          ssl: sslConfig,
      }
    : {
          host: process.env.DB_HOST || 'localhost',
          port: Number(process.env.DB_PORT) || 5432,
          database: process.env.DB_NAME || 'chakanaink',
          user: process.env.DB_USER || 'postgres',
          password: process.env.DB_PASSWORD || 'postgres',
          ssl: sslConfig,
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
        return res.rows[0];
    } catch (error) {
        console.error('❌ Error de conexión a la base de datos PostgreSQL:', error.message);
        throw error;
    }
};

