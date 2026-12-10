import app from './app.js';
import { testConnection, pool } from './config/db.js';
import { ensureDemoUsers } from './services/seedUsers.service.js';
import { warmAiCatalogCache, warmAiEmbeddingModel } from './services/aiService.js';

const PORT = process.env.PORT || 4000;

const startServer = async () => {
    // Probar conectividad con PostgreSQL al iniciar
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

    // Manejo de apagado elegante (Graceful Shutdown)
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

startServer().catch(async (error) => {
    console.error('❌ No se pudo iniciar la API porque PostgreSQL no está disponible:', error.message);
    await pool.end().catch(() => {});
    process.exitCode = 1;
});

export default startServer;
