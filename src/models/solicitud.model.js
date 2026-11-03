import { query } from '../config/db.js';

export const SolicitudModel = {
    /**
     * Crea una solicitud de cotización (Cliente sin cuenta)
     */
    async create({
        codigo_seguimiento,
        nombre_cliente,
        contacto_cliente,
        descripcion_idea,
        zona_cuerpo,
        tamano_cm,
        imagen_referencia_url,
        estilo_sugerido_id,
        tatuador_sugerido_id,
    }) {
        const sql = `
            INSERT INTO solicitudes (
                codigo_seguimiento, nombre_cliente, contacto_cliente,
                descripcion_idea, zona_cuerpo, tamano_cm,
                imagen_referencia_url, estilo_sugerido_id, tatuador_sugerido_id
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING *;
        `;
        const params = [
            codigo_seguimiento,
            nombre_cliente,
            contacto_cliente,
            descripcion_idea,
            zona_cuerpo,
            tamano_cm,
            imagen_referencia_url || null,
            estilo_sugerido_id || null,
            tatuador_sugerido_id || null,
        ];
        const res = await query(sql, params);
        return res.rows[0];
    },

    /**
     * Busca la solicitud por código único alfanumérico (ej: CHK-8592)
     * Retorna datos completos incluyendo cotización y cita asociada si existen
     */
    async findByTrackingCode(codigo) {
        const sql = `
            SELECT 
                s.id,
                s.codigo_seguimiento,
                s.nombre_cliente,
                s.contacto_cliente,
                s.descripcion_idea,
                s.zona_cuerpo,
                s.tamano_cm,
                s.imagen_referencia_url,
                s.estado AS estado_solicitud,
                s.fecha_creacion,
                e.id AS estilo_id,
                e.nombre_estilo,
                u.id AS tatuador_id,
                u.nombre AS tatuador_nombre,
                c.id AS cotizacion_id,
                c.precio_estimado,
                c.numero_sesiones,
                c.observaciones_tecnicas,
                c.fecha_emision AS cotizacion_fecha,
                ci.id AS cita_id,
                ci.fecha_hora AS fecha_cita,
                ci.duracion_estimada_minutos,
                ci.estado_cita
            FROM solicitudes s
            LEFT JOIN estilos e ON s.estilo_sugerido_id = e.id
            LEFT JOIN usuarios u ON s.tatuador_sugerido_id = u.id
            LEFT JOIN cotizaciones c ON c.solicitud_id = s.id
            LEFT JOIN citas ci ON ci.cotizacion_id = c.id
            WHERE UPPER(s.codigo_seguimiento) = UPPER($1)
            LIMIT 1;
        `;
        const res = await query(sql, [codigo.trim()]);
        return res.rows[0] || null;
    },

    /**
     * Obtiene solicitudes con filtros opcionales (para ADMIN y TATUADOR)
     */
    async findAll({ estado, tatuadorId, limit = 50, offset = 0 } = {}) {
        let sql = `
            SELECT 
                s.*,
                e.nombre_estilo,
                u.nombre AS tatuador_asignado_nombre
            FROM solicitudes s
            LEFT JOIN estilos e ON s.estilo_sugerido_id = e.id
            LEFT JOIN usuarios u ON s.tatuador_sugerido_id = u.id
            WHERE 1=1
        `;
        const params = [];
        let paramCount = 1;

        if (estado) {
            sql += ` AND s.estado = $${paramCount}`;
            params.push(estado);
            paramCount++;
        }

        if (tatuadorId) {
            sql += ` AND s.tatuador_sugerido_id = $${paramCount}`;
            params.push(tatuadorId);
            paramCount++;
        }

        sql += ` ORDER BY s.fecha_creacion DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
        params.push(limit, offset);

        const res = await query(sql, params);
        return res.rows;
    },

    /**
     * Actualiza el estado de una solicitud
     */
    async updateStatus(id, nuevoEstado) {
        const sql = `
            UPDATE solicitudes
            SET estado = $1
            WHERE id = $2
            RETURNING *;
        `;
        const res = await query(sql, [nuevoEstado, id]);
        return res.rows[0] || null;
    },

    /**
     * Asigna o reasigna una solicitud a un tatuador
     */
    async assignTattooArtist(id, tatuadorId) {
        const sql = `
            UPDATE solicitudes
            SET tatuador_sugerido_id = $1
            WHERE id = $2
            RETURNING *;
        `;
        const res = await query(sql, [tatuadorId, id]);
        return res.rows[0] || null;
    },
};

