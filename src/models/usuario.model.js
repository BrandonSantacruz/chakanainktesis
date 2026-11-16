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
        try {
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
                GROUP BY u.id, u.nombre, u.email, u.rol, u.telefono, u.biografia, u.tiktok_url, u.instagram_url
                ORDER BY u.nombre ASC;
            `;
            const res = await query(sql);
            return res.rows;
        } catch (error) {
            console.warn('⚠️ [UsuarioModel] Base de datos offline, retornando artistas en memoria:', error.message);
            return [
                {
                    id: '22222222-2222-2222-2222-222222222222',
                    nombre: 'Stev Black',
                    email: 'stev.black@chakanaink.com',
                    rol: 'ADMIN / TATUADOR',
                    telefono: '+593 99 111 2222',
                    biografia: 'Maestro del Blackwork ancestral y el Neotradicional andino. Más de 8 años creando piezas de autor.',
                    instagram_url: 'https://www.instagram.com/chakanaink593/',
                    tiktok_url: 'https://www.tiktok.com/@steveblackink',
                    avatar: '/img/tatuadorstevblack.jpeg',
                    especialidad: 'Blackwork & Neotradicional',
                    especialidades: [
                        { estilo_id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', nombre_estilo: 'Blackwork', es_principal: true, anios_experiencia: 8 },
                        { estilo_id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', nombre_estilo: 'Neotradicional', es_principal: false, anios_experiencia: 6 },
                    ]
                },
                {
                    id: '33333333-3333-3333-3333-333333333333',
                    nombre: 'Josue Ink',
                    email: 'josue.ink@chakanaink.com',
                    rol: 'TATUADOR',
                    telefono: '+593 99 333 4444',
                    biografia: 'Especialista en Realismo de Sombras (Black & Grey) y Fine Line botánico de micro precisión.',
                    instagram_url: 'https://www.instagram.com/chakanaink593/',
                    tiktok_url: 'https://www.tiktok.com/@jotastattoo',
                    avatar: '/img/adtatuadorjosuink.jpeg',
                    especialidad: 'Realismo & Fine Line',
                    especialidades: [
                        { estilo_id: 'cccccccc-cccc-cccc-cccc-cccccccccccc', nombre_estilo: 'Realismo', es_principal: true, anios_experiencia: 7 },
                        { estilo_id: 'dddddddd-dddd-dddd-dddd-dddddddddddd', nombre_estilo: 'Fine Line', es_principal: false, anios_experiencia: 5 },
                    ]
                }
            ];
        }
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

