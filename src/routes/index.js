import { Router } from 'express';
import authRoutes from './auth.routes.js';
import solicitudesRoutes from './solicitudes.routes.js';
import estilosRoutes from './estilos.routes.js';
import portafolioRoutes from './portafolio.routes.js';
import cotizacionesRoutes from './cotizaciones.routes.js';
import citasRoutes from './citas.routes.js';
import aiRoutes from './ai.routes.js';
import adminRoutes from './admin.routes.js';
import tatuadorRoutes from './tatuador.routes.js';
import inventoryRoutes from './inventory.routes.js';
import artistAvailabilityRoutes from './artistAvailability.routes.js';
import { UsuarioModel } from '../models/usuario.model.js';

const router = Router();

// Endpoint de verificación de salud de la API
router.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        service: 'Chakana Ink REST API',
        status: 'UP',
        timestamp: new Date().toISOString(),
    });
});

// Endpoint público para catálogo de artistas/tatuadores y sus especialidades
router.get('/artistas', async (req, res, next) => {
    try {
        const artistas = await UsuarioModel.findAllArtists();
        res.status(200).json({
            success: true,
            count: artistas.length,
            data: artistas,
        });
    } catch (error) {
        next(error);
    }
});

// Montaje de rutas modulares
router.use('/auth', authRoutes);
router.use('/solicitudes', solicitudesRoutes);
router.use('/requests', solicitudesRoutes);
router.use('/estilos', estilosRoutes);
router.use('/portafolio', portafolioRoutes);
router.use('/cotizaciones', cotizacionesRoutes);
router.use('/citas', citasRoutes);
router.use('/ai', aiRoutes);
router.use('/admin', adminRoutes);
router.use('/tatuador', tatuadorRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/artists/:id/availability', artistAvailabilityRoutes);

export default router;

