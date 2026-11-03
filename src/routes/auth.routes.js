import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller.js';
import { authenticateToken, authorizeRoles } from '../middlewares/auth.middleware.js';

const router = Router();

// Iniciar sesión
router.post('/login', AuthController.login);

// Registro de usuarios (Protegido: solo el Administrador puede dar de alta nuevos usuarios/artistas)
router.post('/register', authenticateToken, authorizeRoles('ADMIN'), AuthController.register);

// Perfil del usuario actualmente autenticado
router.get('/me', authenticateToken, AuthController.getProfile);

export default router;

