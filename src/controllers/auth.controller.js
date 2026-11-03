import { AuthService } from '../services/auth.service.js';

export const AuthController = {
    async login(req, res, next) {
        try {
            const { email, password } = req.body;
            const result = await AuthService.login(email, password);
            return res.status(200).json({
                success: true,
                message: 'Inicio de sesión exitoso',
                data: result,
            });
        } catch (error) {
            next(error);
        }
    },

    async register(req, res, next) {
        try {
            const newUser = await AuthService.register(req.body);
            return res.status(201).json({
                success: true,
                message: 'Usuario registrado exitosamente',
                data: newUser,
            });
        } catch (error) {
            next(error);
        }
    },

    async getProfile(req, res, next) {
        try {
            return res.status(200).json({
                success: true,
                data: req.user,
            });
        } catch (error) {
            next(error);
        }
    },
};

