import { pool, query } from '../config/db.js';
import { writeAuditLog } from '../services/audit.service.js';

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
    async create({ cotizacion_id, tatuador_id, actor_user_id = tatuador_id, fecha_hora, duracion_estimada_minutos = 180, notas_cita }) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            // Serializa reservas del mismo artista para evitar colisiones concurrentes.
            const artist = await client.query('SELECT id FROM usuarios WHERE id = $1 FOR UPDATE', [tatuador_id]);
            if (!artist.rowCount) {
                const error = new Error('No se encontró el tatuador seleccionado');
                error.statusCode = 404;
                throw error;
            }
            const quote = await client.query(`
                SELECT c.id, s.id AS solicitud_id, s.estado
                FROM cotizaciones c JOIN solicitudes s ON s.id = c.solicitud_id
                WHERE c.id = $1
            `, [cotizacion_id]);
            if (!quote.rowCount) {
                const error = new Error('La cotización indicada no existe');
                error.statusCode = 404;
                throw error;
            }
            if (quote.rows[0].estado !== 'APROBADA') {
                const error = new Error('El cliente debe aprobar la cotización antes de agendar la cita.');
                error.statusCode = 409;
                throw error;
            }
            const overlap = await client.query(`
                SELECT id FROM citas
                WHERE tatuador_id = $1 AND estado_cita = 'PROGRAMADA'
                  AND (fecha_hora, fecha_hora + (duracion_estimada_minutos || ' minutes')::interval)
                    OVERLAPS ($2::timestamptz, $2::timestamptz + ($3 || ' minutes')::interval)
                LIMIT 1
            `, [tatuador_id, fecha_hora, duracion_estimada_minutos]);
            if (overlap.rowCount) {
                const error = new Error('El tatuador seleccionado ya cuenta con una cita programada en ese rango horario');
                error.statusCode = 409;
                throw error;
            }
            const sql = `
            INSERT INTO citas (cotizacion_id, tatuador_id, fecha_hora, duracion_estimada_minutos, notas_cita)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *;
        `;
            const res = await client.query(sql, [
            cotizacion_id,
            tatuador_id,
            fecha_hora,
            duracion_estimada_minutos,
            notas_cita || null,
        ]);

        // Actualizar la solicitud a estado 'CITADO' a través de la cotización
            await client.query(
            `
            UPDATE solicitudes
            SET estado = 'CITADO'
            WHERE id = (SELECT solicitud_id FROM cotizaciones WHERE id = $1);
            `,
                [cotizacion_id]
            );
            await writeAuditLog(client, {
                userId: actor_user_id, action: 'APPOINTMENT_SCHEDULED', entityType: 'cita', entityId: res.rows[0].id,
                details: { cotizacion_id, tatuador_id, fecha_hora, duracion_estimada_minutos }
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

    async findByTatuador(tatuadorId, { fechaInicio, soloProgramadas = true } = {}) {
        let sql = `
            SELECT 
                ci.id AS id,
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

    async updateStatus(id, nuevoEstado, tatuadorId = null, actorUserId = null) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const res = await client.query(`
                UPDATE citas SET estado_cita = $1
                WHERE id = $2 AND ($3::uuid IS NULL OR tatuador_id = $3)
                RETURNING *
            `, [nuevoEstado, id, tatuadorId]);
            if (!res.rowCount) {
                await client.query('ROLLBACK');
                return null;
            }
            await writeAuditLog(client, {
                userId: actorUserId, action: 'APPOINTMENT_STATUS_UPDATED', entityType: 'cita', entityId: id,
                details: { estado_cita: nuevoEstado }
            });
            await client.query('COMMIT');
            return res.rows[0];
        } catch (error) {
            await client.query('ROLLBACK').catch(() => {});
            throw error;
        } finally {
            client.release();
        }
    },
};

