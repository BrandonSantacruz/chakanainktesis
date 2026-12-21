import { GoogleGenerativeAI } from '@google/generative-ai';
import { query } from '../config/db.js';

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
const AI_TIMEOUT_MS = 6000;
const GEMINI_MODELS = [...new Set([
    GEMINI_MODEL,
    'gemini-3.8-flash',
    'gemini-3-flash-preview',
    'gemini-3.5-flash',
    'gemini-3.1-flash-lite'
])].filter((name) => /^gemini-3(?:[.-]|$)/.test(name));

export async function generateWithFallback(content, generationConfig = {}, timeout = AI_TIMEOUT_MS) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error('Gemini no está configurado.');
    const client = new GoogleGenerativeAI(apiKey);
    const deadline = Date.now() + timeout;
    let lastError;
    const hasImage = Array.isArray(content) && content.some((part) => part.inlineData);
    const models = hasImage ? [...new Set(['gemini-3-flash-preview', ...GEMINI_MODELS])] : GEMINI_MODELS;
    for (const name of models) {
        for (let attempt = 0; attempt < 2; attempt += 1) {
            const remaining = Math.min(name === 'gemini-3-flash-preview' ? (hasImage ? 18000 : 5500) : 2000, deadline - Date.now());
            if (remaining <= 0) throw lastError || new Error('Tiempo de espera de Gemini agotado.');
            try {
                const model = client.getGenerativeModel({ model: name, generationConfig });
                const result = await model.generateContent(content, {
                    timeout: remaining, signal: AbortSignal.timeout(remaining)
                });
                return { result, model: name };
            } catch (error) {
                lastError = error;
                const transient = [429, 503, 500, 502, 504].includes(error.status);
                const timedOut = /abort|timeout|timed out/i.test(`${error.name} ${error.message}`);
                if (!transient && !timedOut && error.status !== 404) throw error;
                if (transient && attempt === 0 && deadline - Date.now() > 500) {
                    await new Promise((resolve) => setTimeout(resolve, 200));
                    continue;
                }
                break;
            }
        }
    }
    throw lastError || new Error('No hay modelos Gemini 3.x disponibles.');
}
let aiCatalogCache = null;
let aiCatalogCachePromise = null;
let aiCatalogCacheRevision = 0;

export function invalidateAiCatalogCache() {
    aiCatalogCacheRevision += 1;
    aiCatalogCache = null;
    aiCatalogCachePromise = null;
}

export async function warmAiCatalogCache() {
    return fetchActiveAiCatalog();
}

export function warmAiEmbeddingModel() {
    return Promise.resolve(null);
}

// ==============================================================================
// 1. UTILIDADES VECTORIALES & MATEMÁTICAS
// ==============================================================================

/**
 * Calcula la similitud cosenoidal entre dos vectores numéricos
 * Similitud = (A · B) / (||A|| * ||B||)
 */
export function calculateCosineSimilarity(vecA, vecB) {
    if (!vecA || !vecB || vecA.length === 0 || vecB.length === 0) {
        throw new Error('Los vectores para cálculo de similitud no pueden estar vacíos.');
    }

    if (vecA.length !== vecB.length) {
        throw new Error(
            `Dimensiones incompatibles: Vector A tiene ${vecA.length} dimensiones, Vector B tiene ${vecB.length}.`
        );
    }

    let dotProduct = 0.0;
    let normA = 0.0;
    let normB = 0.0;

    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        normA += vecA[i] * vecA[i];
        normB += vecB[i] * vecB[i];
    }

    const magnitude = Math.sqrt(normA) * Math.sqrt(normB);
    if (magnitude === 0) return 0.0;

    return dotProduct / magnitude;
}

/**
 * Convierte un string de PostgreSQL o un array numérico en vector JS float[]
 */
export function parseVector(val) {
    if (Array.isArray(val)) return val.map(Number);
    if (typeof val === 'string') {
        const cleaned = val.replace(/^\[|\]$/g, '').trim();
        if (!cleaned) return [];
        return cleaned.split(',').map((num) => parseFloat(num.trim()));
    }
    return [];
}

/**
 * Genera embedding vectorial determinista de respaldo (512 dimensiones)
 */
export function generateFallbackEmbedding(seedText = 'chakana', dim = 512) {
    let hash = 0;
    for (let i = 0; i < seedText.length; i++) {
        hash = (hash << 5) - hash + seedText.charCodeAt(i);
        hash |= 0;
    }
    const vector = [];
    for (let i = 1; i <= dim; i++) {
        vector.push(parseFloat((Math.sin(i * (Math.abs(hash) % 50 + 1) * 0.173) * 0.5).toFixed(4)));
    }
    return vector;
}

// ==============================================================================
// 2. FASE 1: GUARDIÁN Y VALIDADOR (GEMINI EN MODO JSON CON BAJO CONSUMO DE TOKENS)
// ==============================================================================

/**
 * Palabras clave anatómicas por zona para detección heurística de contradicciones
 */
const ZONE_KEYWORDS = {
    pecho: ['pecho', 'clavicula', 'clavícula', 'pectoral', 'seno'],
    antebrazo: ['antebrazo'],
    brazo: ['bicep', 'bícep', 'biceps', 'bíceps', 'tricep', 'trícep', 'triceps', 'tríceps', 'brazo superior'],
    hombro: ['hombro', 'omoplato', 'omóplato'],
    costillas: ['costilla', 'costillas', 'torso', 'abdomen', 'vientre', 'flanco'],
    muslo: ['muslo', 'muslos', 'pierna', 'piernas', 'cuadricep', 'cuádriceps'],
    pantorrilla: ['pantorrilla', 'pantorrillas', 'tobillo', 'tobillos', 'gemelo', 'gemelos'],
    espalda: ['espalda', 'espalda completa', 'espalda alta', 'lumbar', 'columna'],
    mano: ['mano', 'manos', 'muñeca', 'muñecas', 'dedo', 'dedos', 'palma'],
    pie: ['pie', 'pies', 'empeine', 'planta'],
    cuello: ['cuello', 'garganta', 'nuca']
};

/**
 * Validador heurístico local de respaldo para la Fase 1
 */
function localGuardianValidator({ zona_cuerpo, descripcion }) {
    const normalize = (value) => (value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    const text = normalize(descripcion);
    const zone = normalize(zona_cuerpo);

    // Regla c) Si la descripción está vacía pero hay zona seleccionada: VÁLIDO (0 tokens consumidos)
    if (!text) {
        return {
            isValid: true,
            hasContradiction: false,
            errorMessage: ''
        };
    }

    // Regla b) Verificación de relevancia: temas ajenos a tatuajes
    const nonTattooPatterns = [
        /\b(receta|cocinar|ingredientes|pastel|torta|horno|sart[eé]n)\b/i,
        /\b(zapato|zapatos|zapatillas|calzado|sneakers|nike|adidas)\b/i,
        /\b(c[oó]digo|javascript|python|typescript|html|css|sql|function|react)\b/i,
        /\b(comprar auto|reparar coche|neum[aá]tico|bater[ií]a de carro)\b/i,
        /\b(pr[eé]stamo|banco|cr[eé]dito|tarjeta de cr[eé]dito|hipoteca)\b/i
    ];

    for (const pattern of nonTattooPatterns) {
        if (pattern.test(text)) {
            return {
                isValid: false,
                hasContradiction: false,
                errorMessage: 'La solicitud no está relacionada con cotizaciones ni diseño de tatuajes. Por favor describe tu idea de tatuaje.'
            };
        }
    }

    // Regla a) Verificación de contradicción anatómica
    const normalizedKeywords = Object.fromEntries(Object.entries(ZONE_KEYWORDS).map(([key, keywords]) => [
        key,
        keywords.map(normalize)
    ]));
    const hasTerm = (source, term) => {
        const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return new RegExp(`(^|[^a-z0-9])${escapedTerm}($|[^a-z0-9])`).test(source);
    };
    const mentionedZones = Object.entries(normalizedKeywords)
        .filter(([, keywords]) => keywords.some((keyword) => hasTerm(text, keyword)))
        .map(([key]) => key);
    const selectedZones = Object.entries(normalizedKeywords)
        .filter(([, keywords]) => keywords.some((keyword) => hasTerm(zone, keyword)))
        .map(([key]) => key);

    if (mentionedZones.length && selectedZones.length) {
        const conflictingMention = mentionedZones.find((mentioned) => !selectedZones.includes(mentioned));
        if (conflictingMention) {
            const mentionedLabel = normalizedKeywords[conflictingMention].find((keyword) => hasTerm(text, keyword)) || conflictingMention;
            return {
                isValid: false,
                hasContradiction: true,
                errorMessage: `Seleccionaste "${zona_cuerpo}", pero en tu descripción mencionas "${mentionedLabel}". Por favor corrige la zona del cuerpo o tu descripción.`
            };
        }
    }

    return {
        isValid: true,
        hasContradiction: false,
        errorMessage: ''
    };
}

/**
 * GUARDIÁN Y VALIDADOR (GEMINI FASE 1)
 */
export async function validateWithGeminiGuardian({ zona_cuerpo, descripcion }) {
    const textInput = (descripcion || '').trim();
    const zoneInput = (zona_cuerpo || '').trim();

    if (!textInput && zoneInput) {
        return {
            isValid: true,
            hasContradiction: false,
            errorMessage: ''
        };
    }

    if (!textInput && !zoneInput) {
        return {
            isValid: false,
            hasContradiction: false,
            errorMessage: 'Por favor especifica los detalles de tu diseño en la descripción o selecciona la zona anatómica.'
        };
    }

    const localCheck = localGuardianValidator({ zona_cuerpo: zoneInput, descripcion: textInput });
    if (!localCheck.isValid || localCheck.hasContradiction) return localCheck;

    const geminiKey = process.env.GEMINI_API_KEY;

    if (!geminiKey || geminiKey === 'your_gemini_api_key_here') {
        return localGuardianValidator({ zona_cuerpo: zoneInput, descripcion: textInput });
    }

    try {
        const prompt = `Analyze: SelectedZone='${zoneInput}', DescriptionText='${textInput}'.
Respond ONLY with a valid JSON using this exact structure:
{
  "isValid": boolean,
  "hasContradiction": boolean,
  "errorMessage": string
}

Strict Rules:
1. Contradiction Check: If DescriptionText explicitly mentions any anatomical body part not included in SelectedZone, set "hasContradiction": true and explain the mismatch in Spanish in "errorMessage".
2. Relevance Check: If DescriptionText is completely unrelated to tattoos or art (e.g. cooking recipes, shoes, programming code, buying cars), set "isValid": false and explain in Spanish in "errorMessage" that only tattoo quotes are supported.
3. Zone-only / Normal: If valid and matches SelectedZone, set "isValid": true, "hasContradiction": false, "errorMessage": "".`;

        const { result } = await generateWithFallback(prompt, { responseMimeType: 'application/json', temperature: 0.1 }, 8500);
        const responseText = result.response.text();
        const parsed = JSON.parse(responseText);

        return {
            isValid: typeof parsed.isValid === 'boolean' ? parsed.isValid : true,
            hasContradiction: Boolean(parsed.hasContradiction),
            errorMessage: parsed.errorMessage || ''
        };
    } catch (error) {
        console.warn('⚠️ [aiService - Guardian] Fallback a validador local de reglas:', error.message);
        return localGuardianValidator({ zona_cuerpo: zoneInput, descripcion: textInput });
    }
}

// ==============================================================================
// 3. FASE 2: BÚSQUEDA MULTIMODAL (HUGGING FACE CLIP + PGVECTOR)
// ==============================================================================

export async function getEmbeddingFromHuggingFace({ text, imageUrl, imageBase64, imageBuffer, timeout = AI_TIMEOUT_MS }) {
    // Compatibility for callers of the retired provider. Gemini handles images in the recommendation flow.
    return null;
}

// ==============================================================================
// 4. FASE 3: ASESOR ESTÉTICO (GEMINI FASE 2 - JUSTIFICACIÓN TÉCNICA)
// ==============================================================================

export function buildJustificationReview({ tatuadorNombre, estiloNombre, zonaCuerpo, score, tamano }) {
    const zonaTexto = zonaCuerpo ? `en ${zonaCuerpo.toLowerCase()}` : 'en la zona anatómica elegida';
    const percent = Math.round((score || 0.90) * 100);
    const dim = tamano || '12x8 cm';

    if ((tatuadorNombre || '').toLowerCase().includes('stev')) {
        if ((estiloNombre || '').toLowerCase().includes('neotradicional')) {
            return `Te sugerimos a Stev Black debido a su dominio en la técnica Neotradicional, trazo de alto impacto y contraste de sombras en composiciones anatómicas ${zonaTexto}, adaptándose con equilibrio al formato de ${dim} (${percent}% de afinidad).`;
        } else {
            return `Te sugerimos a Stev Black por su especialización en Blackwork, geometría sagrada y tramas oscuras sólidas adaptadas ${zonaTexto}, asegurando máxima definición y longevidad en tamaño de ${dim} (${percent}% de afinidad).`;
        }
    } else {
        if ((estiloNombre || '').toLowerCase().includes('fine line')) {
            return `Te sugerimos a Josué Ink por su precisión milimétrica en Fine Line y micro-ilustraciones con aguja 1RL, logrando trazos ultrafinos y elegancia botánica ${zonaTexto} ideales para ${dim} (${percent}% de afinidad).`;
        } else {
            return `Te sugerimos a Josué Ink debido a su virtuosismo en Realismo en sombras (Black & Grey), logrando texturas fotográficas continuas y volumen que armonizan con la anatomía ${zonaTexto} en proporción ${dim} (${percent}% de afinidad).`;
        }
    }
}

export async function generateGeminiAdvisory({ topMatch, tamano, zonaCuerpo, descripcion, imageBase64 }) {
    const geminiKey = process.env.GEMINI_API_KEY;

    if (!geminiKey || geminiKey === 'your_gemini_api_key_here') {
        return buildJustificationReview({
            tatuadorNombre: topMatch?.tatuador_nombre,
            estiloNombre: topMatch?.nombre_estilo,
            zonaCuerpo: zonaCuerpo || topMatch?.zona_cuerpo,
            score: topMatch?.similitud_score,
            tamano: tamano || '12x8 cm'
        });
    }

    try {
        const prompt = `Eres un asesor de Chakana Ink. Recomienda este tatuaje encontrado:
- Estilo: ${topMatch.nombre_estilo}
- Artista sugerido: ${topMatch.tatuador_nombre}
- Obra de referencia: "${topMatch.titulo}"
- Zona anatómica elegida: "${zonaCuerpo || topMatch.zona_cuerpo}"
- Tamaño solicitado: "${tamano || '12x8 cm'}"
- Idea del cliente: "${descripcion || 'Selección directa por zona anatómica'}"

Instrucciones:
Menciona cómo el estilo se adapta al tamaño de ${tamano || 'las dimensiones seleccionadas'} y a la zona anatómica "${zonaCuerpo || topMatch.zona_cuerpo}".
${imageBase64 ? 'Describe de forma explícita los elementos visuales que ves en la imagen de referencia y relaciona esos elementos con la obra, estilo y artista recomendados. No inventes detalles que no aparecen.' : `Explica cómo el estilo encaja tanto con la zona anatómica "${zonaCuerpo || topMatch.zona_cuerpo}" como con los detalles exactos de la idea del cliente: "${descripcion || 'sin descripción adicional'}".`}
Tono profesional y artístico, máximo 3 líneas. No agregues saludos ni despedidas, solo el párrafo continuo de 2 a 3 líneas.`;

        const content = imageBase64
            ? [{ inlineData: { mimeType: imageBase64.match(/^data:(image\/[\w.+-]+);base64,/)?.[1] || 'image/jpeg', data: imageBase64.replace(/^data:image\/[\w.+-]+;base64,/, '') } }, { text: prompt }]
            : prompt;
        const { result } = await generateWithFallback(content);
        const responseText = result.response.text()?.trim();

        if (responseText) {
            return responseText;
        }
    } catch (error) {
        console.warn('⚠️ [aiService - Advisory] Error al generar asesoría con Gemini, usando fallback técnico:', error.message);
    }

    return buildJustificationReview({
        tatuadorNombre: topMatch?.tatuador_nombre,
        estiloNombre: topMatch?.nombre_estilo,
        zonaCuerpo: zonaCuerpo || topMatch?.zona_cuerpo,
        score: topMatch?.similitud_score,
        tamano: tamano || '12x8 cm'
    });
}

export async function generateGeminiTechnicalReview({ ideaText, tatuadorNombre, estiloNombre, zonaCuerpo, similitudScore }) {
    return generateGeminiAdvisory({
        topMatch: {
            tatuador_nombre: tatuadorNombre,
            nombre_estilo: estiloNombre,
            zona_cuerpo: zonaCuerpo,
            similitud_score: similitudScore,
            titulo: 'Pieza representativa de autor'
        },
        tamano: '12x8 cm',
        zonaCuerpo,
        descripcion: ideaText
    });
}

// ==============================================================================
// 5. PIPELINE PRINCIPAL DE IA (RUTEO AGÉNTICO HÍBRIDO CLIP + GEMINI)
// ==============================================================================

async function fetchActiveAiCatalog() {
    if (aiCatalogCache) return aiCatalogCache;
    if (aiCatalogCachePromise) return aiCatalogCachePromise;

    const revision = aiCatalogCacheRevision;
    const loadPromise = (async () => {
      const result = await query(`
        SELECT
            COALESCE((
                SELECT jsonb_agg(jsonb_build_object(
                    'id', e.id, 'nombre_estilo', e.nombre_estilo, 'descripcion', e.descripcion
                ) ORDER BY e.nombre_estilo)
                FROM estilos e WHERE e.activo = true
            ), '[]'::jsonb) AS estilos,
            COALESCE((
                SELECT jsonb_agg(jsonb_build_object(
                    'portafolio_id', p.id,
                    'titulo', p.titulo,
                    'descripcion', p.descripcion,
                    'imagen_url', p.imagen_url,
                    'zona_cuerpo', p.zona_cuerpo,
                    'estilo_id', e.id,
                    'nombre_estilo', e.nombre_estilo,
                    'embedding_vectorial', p.embedding_vectorial::text,
                    'tatuador_id', u.id,
                    'tatuador_nombre', u.nombre,
                    'biografia', u.biografia,
                    'especialidad', COALESCE(especialidades.lista, e.nombre_estilo)
                ) ORDER BY p.titulo)
                FROM portafolio p
                JOIN estilos e ON e.id = p.estilo_id AND e.activo = true
                JOIN usuarios u ON u.id = p.tatuador_id AND u.activo = true
                    AND LOWER(BTRIM(u.nombre)) NOT IN ('administrador chakana ink', 'tatuador chakana ink')
                    AND LOWER(BTRIM(u.email)) NOT IN ('admin@chakanaink.com', 'tatuador@chakanaink.com')
                LEFT JOIN LATERAL (
                    SELECT string_agg(DISTINCT es.nombre_estilo, ', ' ORDER BY es.nombre_estilo) AS lista
                    FROM tatuadores_estilos te
                    JOIN estilos es ON es.id = te.estilo_id AND es.activo = true
                    WHERE te.tatuador_id = u.id
                ) especialidades ON true
            ), '[]'::jsonb) AS portafolio,
            COALESCE((
                SELECT jsonb_agg(jsonb_build_object(
                    'id', u.id, 'nombre', u.nombre, 'biografia', u.biografia,
                    'especialidad', COALESCE(especialidades.lista, ''), 'email', u.email
                ) ORDER BY u.nombre)
                FROM usuarios u
                LEFT JOIN LATERAL (
                    SELECT string_agg(DISTINCT e.nombre_estilo, ', ' ORDER BY e.nombre_estilo) AS lista
                    FROM tatuadores_estilos te
                    JOIN estilos e ON e.id = te.estilo_id AND e.activo = true
                    WHERE te.tatuador_id = u.id
                ) especialidades ON true
                WHERE u.activo = true AND u.rol::text IN ('ADMIN', 'TATUADOR')
                  AND LOWER(BTRIM(u.nombre)) NOT IN ('administrador chakana ink', 'tatuador chakana ink')
                  AND LOWER(BTRIM(u.email)) NOT IN ('admin@chakanaink.com', 'tatuador@chakanaink.com')
            ), '[]'::jsonb) AS artistas
    `);
      const catalog = result.rows[0];
      const loadedCatalog = {
        styles: catalog?.estilos || [],
        portfolio: (catalog?.portafolio || []).map((piece) => ({
            ...piece,
            _embeddingVector: parseVector(piece.embedding_vectorial)
        })),
        artists: catalog?.artistas || []
      };
      if (revision === aiCatalogCacheRevision) aiCatalogCache = loadedCatalog;
      return loadedCatalog;
    })();
    aiCatalogCachePromise = loadPromise;
    try {
        return await loadPromise;
    } finally {
        if (aiCatalogCachePromise === loadPromise) aiCatalogCachePromise = null;
    }
}

function extractJson(text) {
    const clean = (text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    return JSON.parse(clean);
}

function artistPreferenceFromDescription(description) {
    const text = (description || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (/blackwork|neotradicional|neotrad|tinta negra|dotwork/.test(text)) return 'stev';
    if (/fine[\s-]*line|lineas? finas?|trazos? finos?|realismo|realista|retrato|color(?:es)?|azul|verde/.test(text)) return 'josue';
    return null;
}

function fallbackCatalogMatch(catalog, zona, descripcion, imageVector = null) {
    const normalized = (value) => (value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const tokens = normalized(`${zona} ${descripcion}`).split(/[^a-z0-9]+/).filter((token) => token.length > 2);
    const userIntent = normalized(descripcion);
    const artistStyleSignals = [
        { intent: /fine[\s-]*line|lineas?\s+finas?|trazos?\s+finos?|minimalista|botanic[oa]/, style: /fine\s*line/, artist: /josue/ },
        { intent: /realismo|realista|retrato|fotografic[oa]|sombreado|sombras?|color(?:es)?|azul|verde/, style: /realismo|neotradicional/, artist: /josue/ },
        { intent: /blackwork|tinta\s+negra|alto\s+contraste|geometria\s+sagrada|dotwork/, style: /blackwork/, artist: /stev/ },
        { intent: /neotradicional|neotrad|tradicional|ornamental|mistic[oa]/, style: /neotradicional/, artist: /stev/ },
    ].filter((signal) => signal.intent.test(userIntent));
    const ranked = catalog.portfolio.map((piece) => {
        let score = 0;
        const text = normalized(`${piece.zona_cuerpo} ${piece.titulo} ${piece.descripcion} ${piece.nombre_estilo} ${piece.especialidad}`);
        for (const token of tokens) if (text.includes(token)) score += token.length > 5 ? 2 : 1;
        if (zona && normalized(piece.zona_cuerpo).includes(normalized(zona))) score += 8;
        const styleAndArtist = normalized(`${piece.nombre_estilo} ${piece.especialidad}`);
        const artistName = normalized(piece.tatuador_nombre);
        for (const signal of artistStyleSignals) {
            if (signal.style.test(styleAndArtist)) score += 10;
            if (signal.artist.test(artistName)) score += 5;
        }
        if (imageVector) {
            try {
                const vector = piece._embeddingVector || parseVector(piece.embedding_vectorial);
                if (vector.length === imageVector.length) score += calculateCosineSimilarity(imageVector, vector) * 8;
            } catch { /* no usable stored vector */ }
        }
        return { ...piece, similitud_score: Math.max(0, Math.min(1, score / 40)) };
    }).sort((a, b) => b.similitud_score - a.similitud_score);
    return ranked[0] || null;
}

function getZoneCategory(value) {
    const zone = (value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (/antebrazo|forearm/.test(zone)) return 'antebrazo';
    if (/pecho|pectoral|clavicul|seno/.test(zone)) return 'pecho';
    if (/hombro|omoplato|shoulder/.test(zone)) return 'hombro';
    if (/brazo|biceps|triceps|arm/.test(zone)) return 'brazo';
    if (/costilla|torso|abdomen|flanco/.test(zone)) return 'torso';
    if (/muslo|pierna|cuadriceps|thigh/.test(zone)) return 'pierna';
    if (/pantorrilla|tobillo|gemelo|calf/.test(zone)) return 'pantorrilla';
    if (/espalda|columna|lumbar|back/.test(zone)) return 'espalda';
    if (/mano|muneca|dedo|palma|hand/.test(zone)) return 'mano';
    if (/pie|empeine|planta|foot/.test(zone)) return 'pie';
    if (/cuello|nuca|garganta|neck/.test(zone)) return 'cuello';
    return null;
}

function filterCatalogByZone(portfolio, zone) {
    if (!zone) return portfolio;
    const normalize = (value) => (value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
    const exactZone = normalize(zone);
    const exactMatches = portfolio.filter((piece) => {
        const pieceZone = normalize(piece.zona_cuerpo);
        return pieceZone === exactZone || pieceZone.includes(exactZone) || exactZone.includes(pieceZone);
    });
    if (exactMatches.length) return exactMatches;

    const category = getZoneCategory(zone);
    if (!category) return [];
    const subzone = /intern[oa]|extern[oa]/.exec(normalize(zone))?.[0];
    return portfolio.filter((piece) => {
        const pieceZone = normalize(piece.zona_cuerpo);
        if (getZoneCategory(pieceZone) !== category) return false;
        if (subzone && /intern[oa]|extern[oa]/.test(pieceZone)) return pieceZone.includes(subzone);
        return true;
    });
}

async function selectRecommendationWithGemini({ catalog, zona, descripcion, tamano, imageBase64, preferredPiece }) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;

    const candidates = catalog.portfolio.map(({ portafolio_id, titulo, descripcion, zona_cuerpo, nombre_estilo, tatuador_nombre }) => ({
        id: portafolio_id, titulo, descripcion, zona_cuerpo, nombre_estilo, tatuador_nombre
    }));
    const prompt = `Eres asesor experto de Chakana Ink. Elige una obra EXISTENTE de la lista y devuelve solo JSON válido.
Zona anatómica elegida: ${zona || 'no especificada'}
Descripción exacta del cliente: ${descripcion || 'sin descripción'}
Tamaño solicitado: ${tamano || 'sin especificar'}
${preferredPiece ? `Referencia inicial del catálogo: ${JSON.stringify({ id: preferredPiece.portafolio_id, titulo: preferredPiece.titulo, estilo: preferredPiece.nombre_estilo, artista: preferredPiece.tatuador_nombre })}` : ''}
Obras disponibles: ${JSON.stringify(candidates)}
Artistas activos: ${JSON.stringify(catalog.artists)}
Estilos activos: ${JSON.stringify(catalog.styles.map(({ id, nombre_estilo }) => ({ id, nombre_estilo })))}
Selecciona la mejor obra disponible, con su artista y estilo. Prioriza la especialidad real del artista frente a una elección genérica: Josué Ink para Fine Line, Realismo y solicitudes de color; Stev Black para Blackwork y Neotradicional. Si el texto describe una de esas técnicas, la obra elegida debe corresponder y recomienda al artista asociado en el catálogo. No elijas siempre al mismo artista. Escribe una recomendación natural, entusiasta y conversacional de 3 a 4 líneas, hablándole directamente al cliente de tú. Usa el tamaño, la zona y el texto exacto indicados.
Si el texto menciona trazos, grosor de línea, sombras, curación, contraste o cómo se verá en esa zona, respóndele directamente sobre ese detalle técnico y su adaptación a la zona; explica por qué el artista elegido destaca en esa técnica.
${imageBase64 ? 'Empieza naturalmente con "¡Excelente referencia!" e inspecciona la imagen enviada: describe con precisión los motivos visibles, peso de línea, técnica de sombreado, contraste y composición; conecta lo observado con la obra, estilo y artista elegidos. No inventes detalles.' : ''}
Usa español natural, evita afirmaciones médicas sobre curación y entrega exactamente 3 o 4 líneas separadas por saltos de línea.
JSON: {"obra_id":"id existente","justificacion":"línea 1\\nlínea 2\\nlínea 3\\nlínea 4"}`;
    const content = imageBase64
        ? [
            { inlineData: {
                mimeType: imageBase64.match(/^data:(image\/[\w.+-]+);base64,/)?.[1] || 'image/jpeg',
                data: imageBase64.replace(/^data:image\/[\w.+-]+;base64,/, '')
            } },
            { text: prompt }
        ]
        : prompt;
    const { result, model } = await generateWithFallback(content, { responseMimeType: 'application/json', temperature: 0.2 }, imageBase64 ? 22000 : 10000);
    return { ...extractJson(result.response.text()), model };
}

function buildConversationalFallback({ piece, artist, style, zona, descripcion, tamano, hasImage }) {
    const zone = zona || piece?.zona_cuerpo || 'la zona que elegiste';
    const details = (descripcion || '').trim();
    const lowerDetails = details.toLowerCase();
    const technicalDetail = /traz|l[ií]nea|grosor/.test(lowerDetails)
        ? 'Tendremos en cuenta los trazos y el grosor que mencionas para que conserven claridad y acompañen bien esa zona.'
        : /sombra|sombreado|contraste/.test(lowerDetails)
            ? 'El contraste y las sombras que buscas pueden adaptarse a los volúmenes de esa zona para darles una lectura equilibrada.'
            : /curaci[oó]n|cicatriz/.test(lowerDetails)
                ? 'Sobre la curación, tu tatuador podrá orientarte según tu piel y los cuidados indicados para esta zona.'
                : `La propuesta considera cómo se verá el diseño sobre ${zone} y el formato de ${tamano || 'tu tamaño solicitado'}.`;
    if (hasImage) {
        return `¡Excelente referencia! La obra «${piece?.titulo || 'seleccionada'}» de ${artist?.nombre || 'nuestro artista'} es la coincidencia más cercana del catálogo para tu solicitud.\n${technicalDetail}\nEl estilo ${style?.nombre_estilo || 'recomendado'} y la experiencia de ${artist?.nombre || 'este artista'} pueden llevar la composición a ${zone}.`;
    }
    return `¡Gracias por contarnos tu idea! Para ${zone}, te recomendamos ${artist?.nombre || 'este artista'} y el estilo ${style?.nombre_estilo || 'seleccionado'}, representados en «${piece?.titulo || 'esta obra'}».\n${details ? `Tu concepto («${details}») se puede traducir en una composición acorde con esta zona.` : `Esta obra del catálogo ofrece una referencia pensada para la anatomía de ${zone}.`}\n${technicalDetail}\nEl tamaño solicitado (${tamano || 'por definir'}) se revisará para mantener proporción y legibilidad.`;
}

export async function recommendStylesAndArtists({
    text, descripcion, texto, imageUrl, imagen_url, imageBase64, imagen_base64,
    zona_cuerpo, zona, tamano_cm, tamano, tamaño, topNStyles = 3
}) {
    const activeText = (descripcion || text || texto || '').trim();
    const activeZona = (zona_cuerpo || zona || '').trim();
    const activeTamano = (tamano_cm || tamano || tamaño || '12x8 cm').trim();
    const activeImage = imageBase64 || imagen_base64 || null;
    const activeImageUrl = imageUrl || imagen_url || null;

    if (!activeText && !activeZona && !activeImage && !activeImageUrl) {
        const error = new Error('Por favor especifica una zona, una descripción o sube una imagen para recomendar un tatuaje.');
        error.statusCode = 400;
        throw error;
    }

    if (activeText) {
        const guardian = await validateWithGeminiGuardian({ zona_cuerpo: activeZona, descripcion: activeText });
        if (!guardian.isValid || guardian.hasContradiction) {
            const error = new Error(guardian.errorMessage || 'La descripción no coincide con la zona anatómica seleccionada.');
            error.statusCode = 400;
            error.isGuardianError = true;
            error.hasContradiction = Boolean(guardian.hasContradiction);
            throw error;
        }
    }

    let catalog;
    try {
        catalog = await fetchActiveAiCatalog();
    } catch (cause) {
        const error = new Error('No se pudo consultar el catálogo de tatuajes en PostgreSQL.');
        error.statusCode = 503;
        error.cause = cause;
        throw error;
    }
    if (!catalog.styles.length || !catalog.portfolio.length || !catalog.artists.length) {
        const error = new Error('El catálogo activo no contiene estilos, obras y artistas suficientes para recomendar.');
        error.statusCode = 404;
        throw error;
    }

    const imageVector = null;

    const zonePortfolio = filterCatalogByZone(catalog.portfolio, activeZona);
    if (activeZona && !zonePortfolio.length) {
        const error = new Error('No tenemos obras registradas en esa zona aún.');
        error.statusCode = 404;
        throw error;
    }
    const selectionCatalog = activeZona ? { ...catalog, portfolio: zonePortfolio } : catalog;
    const preferredPiece = fallbackCatalogMatch(selectionCatalog, activeZona, activeText, imageVector);
    let geminiChoice = null;
    try {
        geminiChoice = await selectRecommendationWithGemini({
            catalog: selectionCatalog, zona: activeZona, descripcion: activeText, tamano: activeTamano,
            imageBase64: activeImage, preferredPiece
        });
    } catch {
        // Fallback silencioso a coincidencia de catálogo si Gemini falla
    }

    const geminiPiece = selectionCatalog.portfolio.find((piece) => piece.portafolio_id === geminiChoice?.obra_id || piece.id === geminiChoice?.obra_id);
    const artistPreference = artistPreferenceFromDescription(activeText);
    const normalizeArtistName = (value) => (value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const preferredArtistPieces = artistPreference
        ? selectionCatalog.portfolio.filter((piece) => normalizeArtistName(piece.tatuador_nombre).includes(artistPreference))
        : [];
    const intentPreferredPiece = preferredArtistPieces.length
        ? fallbackCatalogMatch({ ...selectionCatalog, portfolio: preferredArtistPieces }, activeZona, activeText, imageVector)
        : null;
    const geminiMatchesIntent = !artistPreference || normalizeArtistName(geminiPiece?.tatuador_nombre).includes(artistPreference);
    const bestPiece = (intentPreferredPiece && !geminiMatchesIntent ? intentPreferredPiece : null)
        || geminiPiece || intentPreferredPiece || preferredPiece || fallbackCatalogMatch(selectionCatalog, activeZona, activeText, imageVector);
    if (!bestPiece) {
        const error = new Error('No hay obras activas que coincidan con la solicitud.');
        error.statusCode = 404;
        throw error;
    }

    const style = catalog.styles.find((item) => item.id === bestPiece.estilo_id) || {
        id: bestPiece.estilo_id, nombre_estilo: bestPiece.nombre_estilo
    };
    const artist = catalog.artists.find((item) => item.id === bestPiece.tatuador_id) || {
        id: bestPiece.tatuador_id, nombre: bestPiece.tatuador_nombre,
        biografia: bestPiece.biografia, especialidad: bestPiece.especialidad
    };
    const artistAvatar = artist.nombre?.toLowerCase().includes('stev') ? '/img/tatuadorstevblack.jpeg' : '/img/adtatuadorjosuink.jpeg';
    const justification = (geminiChoice?.justificacion || buildConversationalFallback({
        piece: bestPiece, artist, style, zona: activeZona || bestPiece.zona_cuerpo,
        descripcion: activeText, tamano: activeTamano, hasImage: Boolean(activeImage)
    })).trim();

    const topMatch = {
        id: bestPiece.portafolio_id || bestPiece.id,
        titulo: bestPiece.titulo,
        descripcion: bestPiece.descripcion,
        imagen_url: bestPiece.imagen_url,
        zona_cuerpo: bestPiece.zona_cuerpo || activeZona,
        estilo_id: style.id,
        nombre_estilo: style.nombre_estilo,
        tatuador_id: artist.id,
        tatuador_nombre: artist.nombre,
        tatuador_avatar: artistAvatar,
        similitud_score: bestPiece.similitud_score || 0.9
    };
    const recommendedArtist = {
        tatuador_id: artist.id,
        nombre: artist.nombre,
        avatar: artistAvatar,
        foto_url: artist.foto_url || artistAvatar,
        biografia: artist.biografia,
        estilo_especialidad: artist.especialidad || style.nombre_estilo,
        especialidad: artist.especialidad || style.nombre_estilo
    };
    const obraReferencia = {
        id: topMatch.id,
        titulo: topMatch.titulo,
        descripcion: topMatch.descripcion,
        imagen_url: topMatch.imagen_url,
        zona_cuerpo: topMatch.zona_cuerpo,
        estilo_id: style.id,
        nombre_estilo: style.nombre_estilo,
        tatuador_id: artist.id,
        tatuador_nombre: artist.nombre,
        similitud_score: topMatch.similitud_score
    };
    const topStyles = [{ estilo_id: style.id, nombre_estilo: style.nombre_estilo, afinidad_score: topMatch.similitud_score }];
    const similarZone = activeZona
        ? zonePortfolio
        : catalog.portfolio.filter((piece) => piece.estilo_id === style.id);
    const similarWorks = similarZone.filter((piece) => piece.portafolio_id !== topMatch.id).map((piece) => ({
        id: piece.portafolio_id, titulo: piece.titulo, descripcion: piece.descripcion,
        imagen_url: piece.imagen_url, estilo_nombre: piece.nombre_estilo,
        estilo_id: piece.estilo_id, tatuador_id: piece.tatuador_id,
        tatuador_nombre: piece.tatuador_nombre, zona_cuerpo: piece.zona_cuerpo,
        similitud_score: 0.75,
        es_top_match: false
    }));

    const data = {
        estilo_recomendado: style.nombre_estilo,
        estilo_id: style.id,
        tatuador_recomendado: recommendedArtist,
        tatuador_id: artist.id,
        obra_referencia: obraReferencia,
        justificacion: justification,
        match: [topMatch],
        justificacion_ia: justification,
        resena_justificada: justification,
        top_3_estilos: topStyles,
        obras_similares_tatuador: similarWorks,
        obras_zona: similarWorks,
        modelo_ia: activeImage && geminiChoice?.model ? geminiChoice.model : null,
        motor_generativo: geminiChoice?.model ? `google/${geminiChoice.model}` : 'catalogo-local',
        modo_recomendacion: geminiChoice?.model ? 'gemini' : 'fallback'
    };
    return { success: true, ...data, justificacion: justification, data };
}

export default {
    calculateCosineSimilarity,
    parseVector,
    generateFallbackEmbedding,
    getEmbeddingFromHuggingFace,
    validateWithGeminiGuardian,
    generateGeminiAdvisory,
    generateGeminiTechnicalReview,
    buildJustificationReview,
    recommendStylesAndArtists,
    warmAiCatalogCache,
    warmAiEmbeddingModel,
    invalidateAiCatalogCache
};
