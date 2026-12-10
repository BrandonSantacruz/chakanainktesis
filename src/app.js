import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import apiRoutes from './routes/index.js';
import aiRoutes from './routes/aiRoutes.js';
import adminRoutes from './routes/admin.routes.js';
import tatuadorRoutes from './routes/tatuador.routes.js';
import solicitudesRoutes from './routes/solicitudes.routes.js';
import inventoryRoutes from './routes/inventory.routes.js';
import artistAvailabilityRoutes from './routes/artistAvailability.routes.js';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js';

dotenv.config();

const app = express();

// Middlewares de seguridad y observabilidad
app.use(helmet());
app.use(
    cors({
        origin: (origin, callback) => {
            const allowedOrigins = [
                'http://localhost:3000',
                'http://127.0.0.1:3000',
                'http://localhost:5173',
                'http://127.0.0.1:5173',
                ...(process.env.FRONTEND_URL || process.env.CLIENT_URL || '').split(',').map((value) => value.trim()),
            ].filter(Boolean);
            const isNetlifyOrigin = /^https:\/\/[a-z0-9-]+\.netlify\.app$/i.test(origin || '');
            if (!origin || allowedOrigins.includes(origin) || isNetlifyOrigin) {
                return callback(null, true);
            }
            return callback(new Error('El origen de esta solicitud no está autorizado.'));
        },
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    })
);
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Middlewares para parseo de payloads (soporte para Base64 de alta resolución)
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

app.get('/api/health', (_req, res) => res.status(200).json({ status: 'ok' }));

// Montaje de rutas de IA en /api/ai
app.use('/api/ai', aiRoutes);
// Alias para clientes que consumen las rutas de gestión sin versión en el prefijo.
app.use('/api/admin', adminRoutes);
app.use('/api/tatuador', tatuadorRoutes);
app.use('/api/requests', solicitudesRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/artists/:id/availability', artistAvailabilityRoutes);

// Prefijo global de la API REST (versión 1)
app.use('/api/v1', apiRoutes);

// Manejadores de errores
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
