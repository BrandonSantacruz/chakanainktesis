import { Router } from 'express';
import { authenticateToken, authorizeRoles } from '../middlewares/auth.middleware.js';
import { SolicitudesController } from '../controllers/solicitudes.controller.js';
import { CitasController } from '../controllers/citas.controller.js';
import { CotizacionesController } from '../controllers/cotizaciones.controller.js';

const router = Router();
router.use(authenticateToken, authorizeRoles('TATUADOR'));

router.get('/solicitudes', SolicitudesController.getAll);
router.patch('/solicitudes/:id/estado', SolicitudesController.updateStatus);
router.get('/citas/agenda', CitasController.getAgenda);
router.post('/citas', CitasController.create);
router.patch('/citas/:id/estado', CitasController.updateStatus);
router.post('/cotizaciones', CotizacionesController.create);
router.put('/cotizaciones/:id', CotizacionesController.update);
router.get('/cotizaciones/mis-cotizaciones', CotizacionesController.getMyQuotes);

export default router;
