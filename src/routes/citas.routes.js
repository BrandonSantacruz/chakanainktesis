import { Router } from 'express';
import { CitasController } from '../controllers/citas.controller.js';
import { authenticateToken, authorizeRoles } from '../middlewares/auth.middleware.js';

const router = Router();

// Todas las rutas de citas requieren autenticación
router.use(authenticateToken);

// Agendar nueva cita
router.post('/', authorizeRoles('ADMIN', 'TATUADOR'), CitasController.create);

// Consultar agenda del tatuador
router.get('/agenda', authorizeRoles('ADMIN', 'TATUADOR'), CitasController.getAgenda);

// Actualizar estado de una cita (PROGRAMADA, COMPLETADA, CANCELADA)
router.patch('/:id/estado', authorizeRoles('ADMIN', 'TATUADOR'), CitasController.updateStatus);

export default router;

