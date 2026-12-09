import { Router } from 'express';
import { InventoryController } from '../controllers/inventory.controller.js';
import { authenticateToken, authorizeRoles } from '../middlewares/auth.middleware.js';

const router = Router();
router.use(authenticateToken, authorizeRoles('ADMIN'));
router.get('/', InventoryController.getAll);
router.post('/', InventoryController.create);
router.post('/:id/movements', InventoryController.createMovement);

export default router;
