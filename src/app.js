import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import apiRoutes from './routes/index.js';
import aiRoutes from './routes/aiRoutes.js';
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
                process.env.CLIENT_URL,
            ].filter(Boolean);
            if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
                return callback(null, true);
            }
            return callback(null, true);
        },
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    })
);
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Middlewares para parseo de payloads (soporte para Base64 de alta resolución)
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// Montaje de rutas de IA en /api/ai
app.use('/api/ai', aiRoutes);

// Prefijo global de la API REST (versión 1)
app.use('/api/v1', apiRoutes);

// Manejadores de errores
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
