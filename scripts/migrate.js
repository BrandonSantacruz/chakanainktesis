import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import pg from 'pg';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runMigration() {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
        console.error('❌ DATABASE_URL no encontrada en .env');
        process.exit(1);
    }

    console.log('🔄 Conectando a Neon.tech PostgreSQL...');
    const pool = new pg.Pool({
        connectionString: databaseUrl,
        ssl: { rejectUnauthorized: false }
    });

    const client = await pool.connect();

    try {
        console.log('📄 Leyendo database/schema.sql...');
        const schemaPath = path.resolve(__dirname, '../database/schema.sql');
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');

        console.log('⚙️ Ejecutando DDL schema.sql en Neon...');
        await client.query(schemaSql);
        console.log('✅ schema.sql ejecutado correctamente (tablas, ENUMs, triggers, índices HNSW).');

        console.log('📄 Leyendo database/seed.sql...');
        const seedPath = path.resolve(__dirname, '../database/seed.sql');
        const seedSql = fs.readFileSync(seedPath, 'utf8');

        console.log('🌱 Ejecutando seed.sql en Neon...');
        await client.query(seedSql);
        console.log('✅ seed.sql ejecutado correctamente (artistas, estilos, portafolio con zona_cuerpo y redes sociales).');

        // Verificación de los datos
        const usersCheck = await client.query('SELECT id, nombre, rol, tiktok_url, instagram_url FROM usuarios ORDER BY nombre');
        console.log('\n👥 Usuarios en BD:');
        console.table(usersCheck.rows);

        const portfolioCheck = await client.query('SELECT id, titulo, zona_cuerpo, imagen_url FROM portafolio ORDER BY titulo');
        console.log('\n🎨 Portafolio con zonas anatómicas en BD:');
        console.table(portfolioCheck.rows);

    } catch (err) {
        console.error('❌ Error durante la migración:', err);
        process.exit(1);
    } finally {
        client.release();
        await pool.end();
        console.log('\n🔌 Conexión cerrada.');
    }
}

runMigration();

