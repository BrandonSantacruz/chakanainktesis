import { query } from '../config/db.js';

export const CitaModel = {
    /**
     * Verifica si existe una cita programada que se solape con el intervalo deseado
     */
    async checkCollision(tatuadorId, fechaHora, duracionMinutos = 180, excludeCitaId = null) {
        let sql = `
            SELECT id, fecha_hora, duracion_estimada_minutos
            FROM citas
            WHERE tatuador_id = $1
              AND estado_cita = 'PROGRAMADA'
              AND (
                  (fecha_hora, fecha_hora + (duracion_estimada_minutos || ' minutes')::interval)
                  OVERLAPS
                  ($2::timestamptz, $2::timestamptz + ($3 || ' minutes')::interval)
              )
        `;
        const params = [tatuadorId, fechaHora, duracionMinutos];

        if (excludeCitaId) {
            sql += ` AND id <> $4`;
            params.push(excludeCitaId);
        }

        const res = await query(sql, params);
        return res.rowCount > 0;
    },

    /**
     * Crea una cita y actualiza el estado de la solicitud vinculada a 'CITADO'
     */
    async create({ cotizacion_id, tatuador_id, fecha_hora, duracion_estimada_minutos = 180, notas_cita }) {
        const sql = `
            INSERT INTO citas (cotizacion_id, tatuador_id, fecha_hora, duracion_estimada_minutos, notas_cita)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *;
        `;
        const res = await query(sql, [
            cotizacion_id,
            tatuador_id,
            fecha_hora,
            duracion_estimada_minutos,
            notas_cita || null,
        ]);

        // Actualizar la solicitud a estado 'CITADO' a través de la cotización
        await query(
            `
            UPDATE solicitudes
            SET estado = 'CITADO'
            WHERE id = (SELECT solicitud_id FROM cotizaciones WHERE id = $1);
            `,
            [cotizacion_id]
        );

        return res.rows[0];
    },

    async findByTatuador(tatuadorId, { fechaInicio, soloProgramadas = true } = {}) {
        let sql = `
            SELECT 
                ci.id AS cita_id,
                ci.fecha_hora,
                ci.duracion_estimada_minutos,
                ci.estado_cita,
                ci.notas_cita,
                s.codigo_seguimiento,
                s.nombre_cliente,
                s.contacto_cliente,
                s.descripcion_idea,
                co.precio_estimado
            FROM citas ci
            JOIN cotizaciones co ON ci.cotizacion_id = co.id
            JOIN solicitudes s ON co.solicitud_id = s.id
            WHERE ci.tatuador_id = $1
        `;
        const params = [tatuadorId];
        let paramCount = 2;

        if (soloProgramadas) {
            sql += ` AND ci.estado_cita = 'PROGRAMADA'`;
        }

        if (fechaInicio) {
            sql += ` AND ci.fecha_hora >= $${paramCount}`;
            params.push(fechaInicio);
            paramCount++;
        }

        sql += ` ORDER BY ci.fecha_hora ASC;`;

        const res = await query(sql, params);
        return res.rows;
    },

    async updateStatus(id, nuevoEstado) {
        const sql = `
            UPDATE citas
            SET estado_cita = $1
            WHERE id = $2
            RETURNING *;
        `;
        const res = await query(sql, [nuevoEstado, id]);
        return res.rows[0] || null;
    },
};

