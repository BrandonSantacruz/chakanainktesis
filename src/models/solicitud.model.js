import { pool, query } from '../config/db.js';
import { writeAuditLog } from '../services/audit.service.js';

export const SolicitudModel = {
    async approveQuoteByCode(code) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const found = await client.query(
                'SELECT id, codigo_seguimiento, estado FROM solicitudes WHERE UPPER(codigo_seguimiento) = UPPER($1) FOR UPDATE',
                [code]
            );
            if (!found.rowCount) {
                const error = new Error('No se encontró una solicitud con ese código.');
                error.statusCode = 404;
                throw error;
            }
            const request = found.rows[0];
            if (request.estado !== 'COTIZADO') {
                const error = new Error('La cotización solo puede aprobarse cuando su estado es COTIZADO.');
                error.statusCode = 409;
                throw error;
            }
            const updated = await client.query(
                "UPDATE solicitudes SET estado = 'APROBADA' WHERE id = $1 RETURNING *",
                [request.id]
            );
            await writeAuditLog(client, {
                action: 'QUOTE_APPROVED_BY_CLIENT', entityType: 'solicitud', entityId: request.id,
                details: { codigo_seguimiento: request.codigo_seguimiento }
            });
            await client.query('COMMIT');
            return updated.rows[0];
        } catch (error) {
            await client.query('ROLLBACK').catch(() => {});
            throw error;
        } finally {
            client.release();
        }
    },
    async isAssignedToArtist(solicitudId, tatuadorId) {
        const result = await query(
            'SELECT 1 FROM solicitudes WHERE id = $1 AND tatuador_sugerido_id = $2 LIMIT 1',
            [solicitudId, tatuadorId]
        );
        return result.rowCount > 0;
    },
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
        estimated_date,
        imagen_referencia_url,
        estilo_sugerido_id,
        tatuador_sugerido_id,
    }) {
        const sql = `
            INSERT INTO solicitudes (
                codigo_seguimiento, nombre_cliente, contacto_cliente,
                descripcion_idea, zona_cuerpo, tamano_cm, estimated_date,
                imagen_referencia_url, estilo_sugerido_id, tatuador_sugerido_id
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            RETURNING *;
        `;
        const params = [
            codigo_seguimiento,
            nombre_cliente,
            contacto_cliente,
            descripcion_idea,
            zona_cuerpo,
            tamano_cm,
            estimated_date || null,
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
                s.estimated_date,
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
                ci.fecha_hora AS fecha_cita_programada,
                ci.duracion_estimada_minutos,
                ci.estado_cita,
                ci.tatuador_id AS tatuador_asignado_id,
                (SELECT nombre FROM usuarios WHERE id = ci.tatuador_id) AS tatuador_asignado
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
                u.nombre AS tatuador_asignado_nombre,
                latest_quote.id AS cotizacion_id,
                latest_quote.precio_estimado
            FROM solicitudes s
            LEFT JOIN estilos e ON s.estilo_sugerido_id = e.id
            LEFT JOIN usuarios u ON s.tatuador_sugerido_id = u.id
            LEFT JOIN LATERAL (
                SELECT c.id, c.precio_estimado
                FROM cotizaciones c
                WHERE c.solicitud_id = s.id
                ORDER BY c.fecha_emision DESC
                LIMIT 1
            ) latest_quote ON TRUE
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
    async updateStatus(id, nuevoEstado, tatuadorId = null) {
        const sql = `
            UPDATE solicitudes
            SET estado = $1
            WHERE id = $2 AND ($3::uuid IS NULL OR tatuador_sugerido_id = $3)
            RETURNING *;
        `;
        const res = await query(sql, [nuevoEstado, id, tatuadorId]);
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

