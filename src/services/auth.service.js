import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UsuarioModel } from '../models/usuario.model.js';

export const AuthService = {
    /**
     * Autentica a un usuario y genera un token JWT
     */
    async login(email, password) {
        if (!email || !password) {
            const err = new Error('Email y contraseña son obligatorios');
            err.statusCode = 400;
            throw err;
        }

        const user = await UsuarioModel.findByEmail(email);
        if (!user) {
            const err = new Error('Credenciales inválidas: correo no registrado');
            err.statusCode = 401;
            throw err;
        }

        if (!user.activo) {
            const err = new Error('La cuenta de usuario se encuentra desactivada');
            err.statusCode = 403;
            throw err;
        }

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            const err = new Error('Credenciales inválidas: contraseña incorrecta');
            err.statusCode = 401;
            throw err;
        }

        const payload = {
            id: user.id,
            nombre: user.nombre,
            email: user.email,
            rol: user.rol,
        };

        const secret = process.env.JWT_SECRET;
        if (!secret) {
            const err = new Error('La autenticación no está configurada en el servidor.');
            err.statusCode = 500;
            throw err;
        }
        const expiresIn = process.env.JWT_EXPIRES_IN || '7d';

        const token = jwt.sign(payload, secret, { expiresIn });

        // Eliminamos el hash de la respuesta
        const { password_hash, ...userProfile } = user;

        return {
            user: userProfile,
            token,
        };
    },

    /**
     * Registra un nuevo usuario (Tatuador o Admin)
     */
    async register({ nombre, email, password, rol = 'TATUADOR', telefono, biografia }) {
        if (!nombre || !email || !password) {
            const err = new Error('Nombre, email y contraseña son obligatorios');
            err.statusCode = 400;
            throw err;
        }

        const existing = await UsuarioModel.findByEmail(email);
        if (existing) {
            const err = new Error('El correo electrónico ya se encuentra registrado');
            err.statusCode = 409;
            throw err;
        }

        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);

        const newUser = await UsuarioModel.create({
            nombre,
            email,
            password_hash,
            rol,
            telefono,
            biografia,
        });

        return newUser;
    },
};

