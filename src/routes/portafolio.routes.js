import { Router } from 'express';
import { PortafolioController } from '../controllers/portafolio.controller.js';
import { authenticateToken, authorizeRoles } from '../middlewares/auth.middleware.js';

const router = Router();

// Rutas Públicas
router.get('/', PortafolioController.getAll);
router.get('/:id', PortafolioController.getById);
router.post('/buscar-similar', PortafolioController.searchSimilar);

// Rutas Protegidas (TATUADOR y ADMIN pueden subir piezas al portafolio)
router.post('/', authenticateToken, authorizeRoles('ADMIN', 'TATUADOR'), PortafolioController.create);
router.put('/:id', authenticateToken, authorizeRoles('ADMIN', 'TATUADOR'), PortafolioController.update);

export default router;

