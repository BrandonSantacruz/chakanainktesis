import { query } from '../config/db.js';

const PORTFOLIO_SELECT = `
    SELECT
        p.id AS portafolio_id,
        p.titulo,
        p.descripcion,
        p.imagen_url,
        p.embedding_vectorial,
        p.zona_cuerpo,
        e.id AS estilo_id,
        e.nombre_estilo,
        p.tatuador_id,
        u.nombre AS tatuador_nombre
    FROM portafolio p
    JOIN estilos e ON p.estilo_id = e.id
    JOIN usuarios u ON p.tatuador_id = u.id
`;

export const portfolioRepository = {
    async getPortfolioByZone(zonaCuerpo) {
        if (!zonaCuerpo || typeof zonaCuerpo !== 'string' || !zonaCuerpo.trim()) return [];
        const result = await query(
            `${PORTFOLIO_SELECT}
             WHERE LOWER(p.zona_cuerpo) LIKE LOWER($1)
             ORDER BY p.fecha_creacion DESC;`,
            [`%${zonaCuerpo.trim()}%`]
        );
        return result.rows;
    },

    async searchByVector(vectorArray, zonaCuerpo, limit = 10) {
        if (!Array.isArray(vectorArray) || vectorArray.length === 0) return null;
        const vectorLiteral = `[${vectorArray.join(',')}]`;
        const result = await query(
            `SELECT p.id AS portafolio_id, p.titulo, p.descripcion, p.imagen_url,
                    p.embedding_vectorial, p.zona_cuerpo, e.id AS estilo_id,
                    e.nombre_estilo, p.tatuador_id, u.nombre AS tatuador_nombre,
                    1 - (p.embedding_vectorial <=> $1::vector) AS similitud_score
             FROM portafolio p
             JOIN estilos e ON p.estilo_id = e.id
             JOIN usuarios u ON p.tatuador_id = u.id
             WHERE LOWER(p.zona_cuerpo) LIKE LOWER($2)
               AND p.embedding_vectorial IS NOT NULL
             ORDER BY p.embedding_vectorial <=> $1::vector
             LIMIT $3;`,
            [vectorLiteral, `%${(zonaCuerpo || '').trim()}%`, limit]
        );
        return result.rows;
    },

    async getAllPortfolio() {
        const result = await query(
            `${PORTFOLIO_SELECT}
             WHERE p.embedding_vectorial IS NOT NULL
             ORDER BY p.fecha_creacion DESC;`
        );
        return result.rows;
    },
};

export default portfolioRepository;
