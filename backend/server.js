import app from './app.js';
import { testConnection, pool } from './config/db.js';
import { ensureDemoUsers } from '../src/services/seedUsers.service.js';
import { warmAiCatalogCache, warmAiEmbeddingModel } from '../src/services/aiService.js';

const PORT = process.env.PORT || 4000;

export const startServer = async () => {
    await testConnection();
    await ensureDemoUsers();
    await warmAiCatalogCache().catch((error) => {
        console.warn('No se pudo precargar el catálogo para recomendaciones:', error.message);
    });

    const server = app.listen(PORT, () => {
        warmAiEmbeddingModel().catch(() => {});
        console.log(`=================================================`);
        console.log(`🚀 Chakana Ink API corriendo en el puerto: ${PORT}`);
        console.log(`📍 Endpoint AI:   http://localhost:${PORT}/api/ai/recommend`);
        console.log(`📍 Endpoint Base: http://localhost:${PORT}/api/v1`);
        console.log(`🩺 Health check:  http://localhost:${PORT}/api/health`);
        console.log(`🌍 Entorno: ${process.env.NODE_ENV || 'development'}`);
        console.log(`=================================================`);
    });

    const gracefulShutdown = (signal) => {
        console.log(`\n⚠️ Recibida señal [${signal}]. Cerrando servidor HTTP y pool PostgreSQL...`);
        server.close(async () => {
            await pool.end();
            console.log('🛑 Pool de PostgreSQL cerrado. Proceso finalizado.');
            process.exit(0);
        });
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    return server;
};

// Si se ejecuta directamente con node backend/server.js
if (process.argv[1]?.endsWith('backend/server.js')) {
    startServer();
}

export default startServer;

