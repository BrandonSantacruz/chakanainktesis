import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller.js';
import { authenticateToken, authorizeRoles } from '../middlewares/auth.middleware.js';

const router = Router();

// Todas las rutas en /admin requieren rol ADMIN
router.use(authenticateToken, authorizeRoles('ADMIN'));

// Métricas y KPIs
router.get('/kpis', AdminController.getKPIs);

// Gestión de usuarios
router.get('/usuarios', AdminController.getUsuarios);
router.patch('/usuarios/:id/activo', AdminController.toggleUserStatus);

export default router;

