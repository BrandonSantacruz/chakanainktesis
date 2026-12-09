import { pool, query } from '../config/db.js';
import { writeAuditLog } from '../services/audit.service.js';

export const CotizacionModel = {
    async create({ solicitud_id, tatuador_id, actor_user_id = tatuador_id, precio_estimado, numero_sesiones, observaciones_tecnicas }) {
        // En una transacción: inserta cotización y actualiza solicitud a 'COTIZADO'
        const insertSql = `
            INSERT INTO cotizaciones (solicitud_id, tatuador_id, precio_estimado, numero_sesiones, observaciones_tecnicas)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *;
        `;
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const res = await client.query(insertSql, [
            solicitud_id,
            tatuador_id,
            precio_estimado,
            numero_sesiones,
            observaciones_tecnicas || null,
        ]);

        // Actualizar el estado de la solicitud correspondiente
            const updated = await client.query(`UPDATE solicitudes SET estado = 'COTIZADO' WHERE id = $1`, [solicitud_id]);
            if (!updated.rowCount) {
                const error = new Error('La solicitud indicada no existe');
                error.statusCode = 404;
                throw error;
            }
            await writeAuditLog(client, {
                userId: actor_user_id, action: 'QUOTE_CREATED', entityType: 'cotizacion', entityId: res.rows[0].id,
                details: { solicitud_id, precio_estimado, numero_sesiones }
            });
            await client.query('COMMIT');
            return res.rows[0];
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    },

    async update({ id, actor_user_id, tatuador_id = null, precio_estimado, numero_sesiones, observaciones_tecnicas }) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const result = await client.query(`
                UPDATE cotizaciones
                SET precio_estimado = $1, numero_sesiones = $2, observaciones_tecnicas = $3
                WHERE id = $4 AND ($5::uuid IS NULL OR tatuador_id = $5)
                RETURNING *
            `, [precio_estimado, numero_sesiones, observaciones_tecnicas || null, id, tatuador_id]);
            if (!result.rowCount) {
                const error = new Error('Cotización no encontrada o no asignada a tu perfil.');
                error.statusCode = 404;
                throw error;
            }
            await client.query(`
                UPDATE solicitudes SET estado = 'COTIZADO'
                WHERE id = (SELECT solicitud_id FROM cotizaciones WHERE id = $1)
                  AND estado = 'APROBADA'
            `, [id]);
            await writeAuditLog(client, {
                userId: actor_user_id, action: 'QUOTE_UPDATED', entityType: 'cotizacion', entityId: id,
                details: { precio_estimado, numero_sesiones }
            });
            await client.query('COMMIT');
            return result.rows[0];
        } catch (error) {
            await client.query('ROLLBACK').catch(() => {});
            throw error;
        } finally {
            client.release();
        }
    },

    async findById(id, tatuadorId = null) {
        const sql = `
            SELECT c.*, s.codigo_seguimiento, s.nombre_cliente, u.nombre AS tatuador_nombre
            FROM cotizaciones c
            JOIN solicitudes s ON c.solicitud_id = s.id
            JOIN usuarios u ON c.tatuador_id = u.id
            WHERE c.id = $1 AND ($2::uuid IS NULL OR c.tatuador_id = $2);
        `;
        const res = await query(sql, [id, tatuadorId]);
        return res.rows[0] || null;
    },

    async findBySolicitudId(solicitudId) {
        const sql = `
            SELECT c.*, u.nombre AS tatuador_nombre
            FROM cotizaciones c
            JOIN usuarios u ON c.tatuador_id = u.id
            WHERE c.solicitud_id = $1;
        `;
        const res = await query(sql, [solicitudId]);
        return res.rows[0] || null;
    },

    async findAllByTatuador(tatuadorId) {
        const sql = `
            SELECT c.*, s.codigo_seguimiento, s.nombre_cliente, s.contacto_cliente, s.descripcion_idea
            FROM cotizaciones c
            JOIN solicitudes s ON c.solicitud_id = s.id
            WHERE c.tatuador_id = $1
            ORDER BY c.fecha_emision DESC;
        `;
        const res = await query(sql, [tatuadorId]);
        return res.rows;
    },
};

