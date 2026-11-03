import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import apiRoutes from './routes/index.js';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js';

dotenv.config();

const app = express();

// Middlewares de seguridad y observabilidad
app.use(helmet());
app.use(
    cors({
        origin: process.env.CLIENT_URL || '*',
        credentials: true,
    })
);
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Middlewares para parseo de payloads
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Prefijo global de la API REST
app.use('/api/v1', apiRoutes);

// Manejadores de errores
app.use(notFoundHandler);
app.use(errorHandler);

export default app;

