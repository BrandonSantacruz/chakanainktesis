import { query } from '../config/db.js';

export const UsuarioModel = {
    /**
     * Busca usuario por email
     */
    async findByEmail(email) {
        const sql = `
            SELECT id, nombre, email, password_hash, rol, telefono, biografia, activo, fecha_creacion
            FROM usuarios
            WHERE LOWER(email) = LOWER($1)
            LIMIT 1;
        `;
        const res = await query(sql, [email]);
        return res.rows[0] || null;
    },

    /**
     * Busca usuario por ID
     */
    async findById(id) {
        const sql = `
            SELECT id, nombre, email, rol, telefono, biografia, activo, fecha_creacion
            FROM usuarios
            WHERE id = $1
            LIMIT 1;
        `;
        const res = await query(sql, [id]);
        return res.rows[0] || null;
    },

    /**
     * Obtiene el listado de todos los tatuadores activos junto con sus estilos
     */
    async findAllArtists() {
        const sql = `
                SELECT 
                    u.id,
                    u.nombre,
                    u.email,
                    u.rol,
                    u.telefono,
                    u.biografia,
                    u.tiktok_url,
                    u.instagram_url,
                    COALESCE(
                        json_agg(
                            json_build_object(
                                'estilo_id', e.id,
                                'nombre_estilo', e.nombre_estilo,
                                'es_principal', te.es_especialidad_principal,
                                'anios_experiencia', te.anios_experiencia
                            )
                        ) FILTER (WHERE e.id IS NOT NULL), '[]'
                    ) AS especialidades
                FROM usuarios u
                LEFT JOIN tatuadores_estilos te ON u.id = te.tatuador_id
                LEFT JOIN estilos e ON te.estilo_id = e.id
                WHERE u.activo = true AND (u.rol = 'TATUADOR' OR u.rol = 'ADMIN')
                  AND LOWER(BTRIM(u.nombre)) NOT IN ('administrador chakana ink', 'tatuador chakana ink')
                  AND LOWER(BTRIM(u.email)) NOT IN ('admin@chakanaink.com', 'tatuador@chakanaink.com')
                GROUP BY u.id, u.nombre, u.email, u.rol, u.telefono, u.biografia, u.tiktok_url, u.instagram_url
                ORDER BY u.nombre ASC;
        `;
        const res = await query(sql);
        return res.rows;
    },

    /**
     * Crea un nuevo usuario
     */
    async create({ nombre, email, password_hash, rol = 'TATUADOR', telefono, biografia }) {
        const sql = `
            INSERT INTO usuarios (nombre, email, password_hash, rol, telefono, biografia)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id, nombre, email, rol, telefono, biografia, activo, fecha_creacion;
        `;
        const res = await query(sql, [nombre, email, password_hash, rol, telefono, biografia]);
        return res.rows[0];
    },
};

