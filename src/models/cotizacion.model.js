import { query } from '../config/db.js';

export const CotizacionModel = {
    async create({ solicitud_id, tatuador_id, precio_estimado, numero_sesiones, observaciones_tecnicas }) {
        // En una transacción: inserta cotización y actualiza solicitud a 'COTIZADO'
        const insertSql = `
            INSERT INTO cotizaciones (solicitud_id, tatuador_id, precio_estimado, numero_sesiones, observaciones_tecnicas)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *;
        `;
        const res = await query(insertSql, [
            solicitud_id,
            tatuador_id,
            precio_estimado,
            numero_sesiones,
            observaciones_tecnicas || null,
        ]);

        // Actualizar el estado de la solicitud correspondiente
        await query(`UPDATE solicitudes SET estado = 'COTIZADO' WHERE id = $1`, [solicitud_id]);

        return res.rows[0];
    },

    async findById(id) {
        const sql = `
            SELECT c.*, s.codigo_seguimiento, s.nombre_cliente, u.nombre AS tatuador_nombre
            FROM cotizaciones c
            JOIN solicitudes s ON c.solicitud_id = s.id
            JOIN usuarios u ON c.tatuador_id = u.id
            WHERE c.id = $1;
        `;
        const res = await query(sql, [id]);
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

