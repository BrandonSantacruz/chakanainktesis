import { Router } from 'express';
import { SolicitudesController } from '../controllers/solicitudes.controller.js';
import { authenticateToken, authorizeRoles } from '../middlewares/auth.middleware.js';

const router = Router();

// Rutas Públicas (Cliente sin cuenta)
router.post('/', SolicitudesController.create);
router.get('/seguimiento/:codigo', SolicitudesController.trackByCode);
router.post('/track/:code/approve', SolicitudesController.approveQuote);

// Rutas Protegidas (ADMIN y TATUADOR)
router.get('/', authenticateToken, authorizeRoles('ADMIN', 'TATUADOR'), SolicitudesController.getAll);
router.patch('/:id/estado', authenticateToken, authorizeRoles('ADMIN', 'TATUADOR'), SolicitudesController.updateStatus);

// Ruta Exclusiva de ADMIN
router.patch('/:id/asignar', authenticateToken, authorizeRoles('ADMIN'), SolicitudesController.assignArtist);

export default router;

