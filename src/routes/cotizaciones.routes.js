import { Router } from 'express';
import { CotizacionesController } from '../controllers/cotizaciones.controller.js';
import { authenticateToken, authorizeRoles } from '../middlewares/auth.middleware.js';

const router = Router();

// Todas las rutas de cotización requieren autenticación
router.use(authenticateToken);

// Emitir nueva cotización (TATUADOR y ADMIN)
router.post('/', authorizeRoles('ADMIN', 'TATUADOR'), CotizacionesController.create);
router.put('/:id', authorizeRoles('ADMIN', 'TATUADOR'), CotizacionesController.update);

// Ver cotizaciones asignadas al tatuador autenticado
router.get('/mis-cotizaciones', authorizeRoles('TATUADOR'), CotizacionesController.getMyQuotes);

// Ver cotización específica por ID
router.get('/:id', authorizeRoles('ADMIN', 'TATUADOR'), CotizacionesController.getById);

export default router;

