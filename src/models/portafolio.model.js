import { pool, query } from '../config/db.js';
import { writeAuditLog } from '../services/audit.service.js';
import { invalidateAiCatalogCache } from '../services/aiService.js';

export const PortafolioModel = {
    async findAll({ tatuadorId, estiloId, limit = 50, offset = 0 } = {}) {
        let sql = `
                SELECT 
                    p.id,
                    p.titulo,
                    p.descripcion,
                    p.imagen_url,
                    p.zona_cuerpo,
                    p.fecha_creacion,
                    u.id AS tatuador_id,
                    u.nombre AS tatuador_nombre,
                    e.id AS estilo_id,
                    e.nombre_estilo
                FROM portafolio p
                JOIN usuarios u ON p.tatuador_id = u.id
                JOIN estilos e ON p.estilo_id = e.id
                WHERE 1=1
        `;
            const params = [];
            let paramCount = 1;

            if (tatuadorId) {
                sql += ` AND p.tatuador_id = $${paramCount}`;
                params.push(tatuadorId);
                paramCount++;
            }

            if (estiloId) {
                sql += ` AND p.estilo_id = $${paramCount}`;
                params.push(estiloId);
                paramCount++;
            }

        sql += ` ORDER BY p.fecha_creacion DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
        params.push(limit, offset);

        const res = await query(sql, params);
        return res.rows;
    },

    async findById(id) {
        const sql = `
            SELECT p.*, u.nombre AS tatuador_nombre, e.nombre_estilo
            FROM portafolio p
            JOIN usuarios u ON p.tatuador_id = u.id
            JOIN estilos e ON p.estilo_id = e.id
            WHERE p.id = $1;
        `;
        const res = await query(sql, [id]);
        return res.rows[0] || null;
    },

    async create({ tatuador_id, actor_user_id = tatuador_id, estilo_id, titulo, descripcion, imagen_url, embedding_vectorial }) {
        const sql = `
            INSERT INTO portafolio (tatuador_id, estilo_id, titulo, descripcion, imagen_url, embedding_vectorial)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id, tatuador_id, estilo_id, titulo, descripcion, imagen_url, fecha_creacion;
        `;
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const res = await client.query(sql, [
            tatuador_id,
            estilo_id,
            titulo,
            descripcion || null,
            imagen_url,
            embedding_vectorial || null,
            ]);
            await writeAuditLog(client, {
                userId: actor_user_id, action: 'PORTFOLIO_ITEM_CREATED', entityType: 'portafolio', entityId: res.rows[0].id,
                details: { titulo, estilo_id, tatuador_id }
            });
            await client.query('COMMIT');
            invalidateAiCatalogCache();
            return res.rows[0];
        } catch (error) {
            await client.query('ROLLBACK').catch(() => {});
            throw error;
        } finally {
            client.release();
        }
    },

    async update({ id, actor_user_id, owner_artist_id = null, estilo_id, titulo, descripcion, imagen_url, embedding_vectorial }) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const res = await client.query(`
                UPDATE portafolio
                SET estilo_id = $1, titulo = $2, descripcion = $3, imagen_url = $4,
                    embedding_vectorial = COALESCE($5, embedding_vectorial)
                WHERE id = $6 AND ($7::uuid IS NULL OR tatuador_id = $7)
                RETURNING id, tatuador_id, estilo_id, titulo, descripcion, imagen_url, fecha_creacion
            `, [estilo_id, titulo, descripcion || null, imagen_url, embedding_vectorial || null, id, owner_artist_id]);
            if (!res.rowCount) {
                const error = new Error('Obra no encontrada o no asignada a tu perfil.');
                error.statusCode = 404;
                throw error;
            }
            await writeAuditLog(client, {
                userId: actor_user_id, action: 'PORTFOLIO_ITEM_UPDATED', entityType: 'portafolio', entityId: id,
                details: { titulo, estilo_id }
            });
            await client.query('COMMIT');
            invalidateAiCatalogCache();
            return res.rows[0];
        } catch (error) {
            await client.query('ROLLBACK').catch(() => {});
            throw error;
        } finally {
            client.release();
        }
    },

    /**
     * Búsqueda por similitud semántica/visual usando pgvector
     * @param {Array<number>|string} embedding - Vector de 512 dimensiones
     * @param {number} limit
     */
    async searchSimilar(embedding, limit = 4) {
        const vectorStr = Array.isArray(embedding) ? `[${embedding.join(',')}]` : embedding;
        const sql = `
            SELECT 
                p.id,
                p.titulo,
                p.descripcion,
                p.imagen_url,
                e.nombre_estilo,
                u.nombre AS tatuador_nombre,
                ROUND((1 - (p.embedding_vectorial <=> $1::vector))::numeric, 4) AS score_similitud
            FROM portafolio p
            JOIN estilos e ON p.estilo_id = e.id
            JOIN usuarios u ON p.tatuador_id = u.id
            WHERE p.embedding_vectorial IS NOT NULL
            ORDER BY p.embedding_vectorial <=> $1::vector ASC
            LIMIT $2;
        `;
        const res = await query(sql, [vectorStr, limit]);
        return res.rows;
    },
};

