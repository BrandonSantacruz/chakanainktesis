import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';

const DEMO_USERS = [
    { nombre: 'Administrador Chakana Ink', email: 'admin@chakanaink.com', password: 'admin1234', rol: 'ADMIN' },
    { nombre: 'Tatuador Chakana Ink', email: 'tatuador@chakanaink.com', password: 'tato1234', rol: 'TATUADOR' },
];

export async function ensureDemoUsers() {
    for (const user of DEMO_USERS) {
        const passwordHash = await bcrypt.hash(user.password, 12);
        await query(`
            INSERT INTO usuarios (nombre, email, password_hash, rol, activo)
            VALUES ($1, $2, $3, $4, true)
            ON CONFLICT ((LOWER(email))) DO UPDATE SET
                nombre = EXCLUDED.nombre,
                password_hash = EXCLUDED.password_hash,
                rol = EXCLUDED.rol,
                activo = true,
                fecha_actualizacion = CURRENT_TIMESTAMP;
        `, [user.nombre, user.email, passwordHash, user.rol]);
    }
}
