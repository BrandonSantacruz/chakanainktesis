import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';

/**
 * Middleware para validar el token JWT en el header Authorization
 */
export const authenticateToken = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Acceso no autorizado: Token de autenticación no proporcionado',
            });
        }

        const secret = process.env.JWT_SECRET;
        if (!secret) {
            return res.status(500).json({
                success: false,
                message: 'La autenticación no está configurada en el servidor.',
            });
        }
        
        jwt.verify(token, secret, async (err, decoded) => {
            if (err) {
                const message = err.name === 'TokenExpiredError' 
                    ? 'El token ha expirado. Por favor, inicie sesión nuevamente' 
                    : 'Token inválido o corrupto';
                return res.status(401).json({ success: false, message });
            }

            // Opcional: Validar que el usuario siga existiendo y esté activo en la BD
            try {
                const userRes = await query(
                    'SELECT id, nombre, email, rol, activo FROM usuarios WHERE id = $1 LIMIT 1',
                    [decoded.id]
                );

                if (userRes.rowCount === 0 || !userRes.rows[0].activo) {
                    return res.status(401).json({
                        success: false,
                        message: 'El usuario ya no existe o su cuenta ha sido desactivada',
                    });
                }

                // Inyectar datos del usuario autenticado en la solicitud
                req.user = userRes.rows[0];
                next();
            } catch {
                return res.status(503).json({
                    success: false,
                    message: 'No se pudo validar el usuario en la base de datos. Intenta nuevamente.',
                });
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error interno en el middleware de autenticación',
            error: error.message,
        });
    }
};

/**
 * Middleware para autorización basada en roles (RBAC)
 * @param {...string} allowedRoles - Lista de roles permitidos ('ADMIN', 'TATUADOR')
 */
export const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'No autenticado: Debe iniciar sesión para acceder a este recurso',
            });
        }

        if (!allowedRoles.includes(req.user.rol)) {
            return res.status(403).json({
                success: false,
                message: `Acceso denegado: Su rol (${req.user.rol}) no tiene permisos para esta acción. Roles requeridos: [${allowedRoles.join(', ')}]`,
            });
        }

        next();
    };
};

