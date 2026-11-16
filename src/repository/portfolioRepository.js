import { query } from '../config/db.js';

// Catálogo estructurado en memoria según zona anatómica
export const FALLBACK_CATALOG_PIECES = [
    {
        portafolio_id: 'e1111111-1111-1111-1111-111111111111',
        titulo: 'Composición Mística Antebrazo',
        descripcion: 'Diseño de alto contraste y líneas sólidas adaptado anatómicamente al antebrazo interno.',
        imagen_url: '/img/antebrazointerno1.jpeg',
        zona_cuerpo: 'Antebrazo interno',
        estilo_id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        nombre_estilo: 'Blackwork',
        tatuador_id: '22222222-2222-2222-2222-222222222222',
        tatuador_nombre: 'Stev Black',
    },
    {
        portafolio_id: 'e2222222-2222-2222-2222-222222222222',
        titulo: 'Guardián Neotradicional',
        descripcion: 'Pieza neotradicional con trazos firmes y saturación sólida en la zona exterior del antebrazo.',
        imagen_url: '/img/antebrazoexterno1.jpeg',
        zona_cuerpo: 'Antebrazo externo',
        estilo_id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        nombre_estilo: 'Neotradicional',
        tatuador_id: '22222222-2222-2222-2222-222222222222',
        tatuador_nombre: 'Stev Black',
    },
    {
        portafolio_id: 'e3333333-3333-3333-3333-333333333333',
        titulo: 'Geometría Sagrada Exterior',
        descripcion: 'Tramas geométricas y contraste profundo en el antebrazo externo con precisión milimétrica.',
        imagen_url: '/img/antebrazoexterno2.jpeg',
        zona_cuerpo: 'Antebrazo externo',
        estilo_id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        nombre_estilo: 'Blackwork',
        tatuador_id: '22222222-2222-2222-2222-222222222222',
        tatuador_nombre: 'Stev Black',
    },
    {
        portafolio_id: 'e4444444-4444-4444-4444-444444444444',
        titulo: 'Fuerza Ancestral en Brazo Superior',
        descripcion: 'Composición estructurada que acompaña la musculatura del brazo superior, bíceps y tríceps.',
        imagen_url: '/img/brazosuperior-tricep.jpeg',
        zona_cuerpo: 'Brazo superior / Bíceps/Tríceps',
        estilo_id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        nombre_estilo: 'Neotradicional',
        tatuador_id: '22222222-2222-2222-2222-222222222222',
        tatuador_nombre: 'Stev Black',
    },
    {
        portafolio_id: 'e5555555-5555-5555-5555-555555555555',
        titulo: 'Pectoral y Clavícula Ritual',
        descripcion: 'Composición abierta y simétrica sobre el pecho y la clavícula con texturas densas y místicas.',
        imagen_url: '/img/pecho-clavicula1.jpeg',
        zona_cuerpo: 'Pecho / Clavícula',
        estilo_id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        nombre_estilo: 'Blackwork',
        tatuador_id: '22222222-2222-2222-2222-222222222222',
        tatuador_nombre: 'Stev Black',
    },
    {
        portafolio_id: 'e6666666-6666-6666-6666-666666666666',
        titulo: 'Alas en Hombro y Omóplato',
        descripcion: 'Retrato y alas en degradados sutiles que abrazan el omóplato con flujo anatómico natural.',
        imagen_url: '/img/hombro-omoplato1.jpeg',
        zona_cuerpo: 'Hombro / Omóplato',
        estilo_id: 'cccccccc-cccc-cccc-cccc-cccccccccccc',
        nombre_estilo: 'Realismo',
        tatuador_id: '33333333-3333-3333-3333-333333333333',
        tatuador_nombre: 'Josué Ink',
    },
    {
        portafolio_id: 'e7777777-7777-7777-7777-777777777777',
        titulo: 'Detalle Botánico en Costillas',
        descripcion: 'Líneas delicadas y sombras difuminadas sobre el torso lateral y la zona costal con aguja 1RL.',
        imagen_url: '/img/costillas-torso1f.jpeg',
        zona_cuerpo: 'Costillas / Torso',
        estilo_id: 'dddddddd-dddd-dddd-dddd-dddddddddddd',
        nombre_estilo: 'Fine Line',
        tatuador_id: '33333333-3333-3333-3333-333333333333',
        tatuador_nombre: 'Josué Ink',
    },
    {
        portafolio_id: 'e8888888-8888-8888-8888-888888888888',
        titulo: 'Escultura Clásica en Muslo',
        descripcion: 'Realismo en escala de grises con volumen, textura de mármol y degradados continuos en pierna.',
        imagen_url: '/img/muslo-pierna1.jpeg',
        zona_cuerpo: 'Muslo / Pierna',
        estilo_id: 'cccccccc-cccc-cccc-cccc-cccccccccccc',
        nombre_estilo: 'Realismo',
        tatuador_id: '33333333-3333-3333-3333-333333333333',
        tatuador_nombre: 'Josué Ink',
    },
    {
        portafolio_id: 'e9999999-9999-9999-9999-999999999999',
        titulo: 'Micro-Ilustración en Pantorrilla',
        descripcion: 'Composición vertical con aguja micro 1RL adaptada a la curvatura de la pantorrilla y tobillo.',
        imagen_url: '/img/pantorilla-tobilllo.jpeg',
        zona_cuerpo: 'Pantorrilla / Tobillo',
        estilo_id: 'dddddddd-dddd-dddd-dddd-dddddddddddd',
        nombre_estilo: 'Fine Line',
        tatuador_id: '33333333-3333-3333-3333-333333333333',
        tatuador_nombre: 'Josué Ink',
    },
    {
        portafolio_id: 'e0000000-0000-0000-0000-000000000000',
        titulo: 'Insignia Chakana Ink Studio',
        descripcion: 'Diseño oficial de la marca: cruz andina Chakana con estética ritual y geometría contemporánea en espalda alta.',
        imagen_url: '/img/logot.jpeg',
        zona_cuerpo: 'Espalda completa / Alta',
        estilo_id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        nombre_estilo: 'Blackwork',
        tatuador_id: '33333333-3333-3333-3333-333333333333',
        tatuador_nombre: 'Josué Ink',
    }
];

export const portfolioRepository = {
    /**
     * Consulta el catálogo de portafolio aplicando filtro ESTRICTO por zona anatómica.
     * REGLA DE ORO: Si no hay resultados para esa zona, devuelve un array vacío [].
     * Bajo ninguna circunstancia se mezclan piezas de otras partes del cuerpo.
     * @param {string} zonaCuerpo - Zona corporal requerida (ej: 'Antebrazo interno', 'Pecho / Clavícula')
     * @returns {Promise<Array>} Lista de piezas pertenecientes exclusivamente a esa zona anatómica o []
     */
    async getPortfolioByZone(zonaCuerpo) {
        if (!zonaCuerpo || typeof zonaCuerpo !== 'string' || !zonaCuerpo.trim()) {
            return [];
        }

        const normalizedZone = `%${zonaCuerpo.trim()}%`;

        // Consulta SQL parametrizada exacta requerida por la arquitectura
        const sql = `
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
            WHERE LOWER(p.zona_cuerpo) LIKE LOWER($1) AND p.embedding_vectorial IS NOT NULL;
        `;

        try {
            const res = await query(sql, [normalizedZone]);

            if (res && res.rows && res.rows.length > 0) {
                return res.rows;
            }

            // Fallback secundario controlado en BD: busca por descripción de la MISMA zona
            const sqlDesc = `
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
                WHERE LOWER(p.descripcion) LIKE LOWER($1) AND p.embedding_vectorial IS NOT NULL;
            `;

            const resDesc = await query(sqlDesc, [normalizedZone]);
            if (resDesc && resDesc.rows && resDesc.rows.length > 0) {
                return resDesc.rows;
            }
        } catch (dbError) {
            console.warn('⚠️ [portfolioRepository] Base de datos no disponible o tabla en actualización. Verificando catálogo en memoria para la zona:', dbError.message);
        }

        // Catálogo local en memoria estrictamente filtrado por la zona anatómica
        const targetLower = zonaCuerpo.toLowerCase().trim();
        const memoryMatches = FALLBACK_CATALOG_PIECES.filter((piece) => {
            const pZone = (piece.zona_cuerpo || '').toLowerCase();
            return pZone.includes(targetLower) || targetLower.includes(pZone);
        });

        // REGLA DE ORO: Si no hay coincidencias para esa zona, retornar estrictamente []
        return memoryMatches;
    },

    /**
     * Búsqueda vectorial nativa con pgvector Cosine Similarity (<=>).
     * Usar cuando la DB está disponible y se dispone de un vector de embedding real o de respaldo.
     *
     * @param {number[]} vectorArray - Vector de embedding (512 dimensiones float)
     * @param {string} zonaCuerpo - Zona corporal para filtrar (ej: 'Antebrazo interno')
     * @param {number} [limit=10] - Número máximo de resultados
     * @returns {Promise<Array|null>} Filas ordenadas por similitud descendente, o null si DB offline
     */
    async searchByVector(vectorArray, zonaCuerpo, limit = 10) {
        if (!vectorArray || !Array.isArray(vectorArray) || vectorArray.length === 0) {
            return null;
        }

        // Convertir el array JS en el formato de cadena que acepta pgvector: '[0.1,0.2,...]'
        const vectorLiteral = `[${vectorArray.join(',')}]`;
        const normalizedZone = `%${(zonaCuerpo || '').trim()}%`;

        const sql = `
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
                u.nombre AS tatuador_nombre,
                1 - (p.embedding_vectorial <=> $1::vector) AS similitud_score
            FROM portafolio p
            JOIN estilos e ON p.estilo_id = e.id
            JOIN usuarios u ON p.tatuador_id = u.id
            WHERE LOWER(p.zona_cuerpo) LIKE LOWER($2)
              AND p.embedding_vectorial IS NOT NULL
            ORDER BY p.embedding_vectorial <=> $1::vector
            LIMIT $3;
        `;

        try {
            const res = await query(sql, [vectorLiteral, normalizedZone, limit]);
            if (res && res.rows && res.rows.length > 0) {
                return res.rows;
            }
            return [];
        } catch (dbError) {
            console.warn('⚠️ [portfolioRepository.searchByVector] DB no disponible, usando similitud en memoria:', dbError.message);
            return null; // null indica al servicio que debe calcular similitud en memoria
        }
    },

    /**
     * Consulta el catálogo completo únicamente cuando se requiera sin filtro anatómico
     */
    async getAllPortfolio() {
        const sql = `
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
            WHERE p.embedding_vectorial IS NOT NULL;
        `;

        try {
            const res = await query(sql);
            if (res && res.rows && res.rows.length > 0) {
                return res.rows;
            }
        } catch (dbError) {
            console.warn('⚠️ [portfolioRepository] Fallback global a catálogo en memoria:', dbError.message);
        }

        return FALLBACK_CATALOG_PIECES;
    }
};

export default portfolioRepository;
