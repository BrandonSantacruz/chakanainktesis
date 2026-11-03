import { Router } from 'express';
import { EstilosController } from '../controllers/estilos.controller.js';
import { authenticateToken, authorizeRoles } from '../middlewares/auth.middleware.js';

const router = Router();

// Público: Ver catálogo de estilos
router.get('/', EstilosController.getAll);

// Protegido (Solo ADMIN): Crear nuevo estilo
router.post('/', authenticateToken, authorizeRoles('ADMIN'), EstilosController.create);

export default router;

