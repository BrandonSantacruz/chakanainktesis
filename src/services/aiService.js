import { GoogleGenerativeAI } from '@google/generative-ai';
import { portfolioRepository } from '../repository/portfolioRepository.js';

const HF_MODEL = 'openai/clip-vit-base-patch32';
const HF_API_URL = `https://api-inference.huggingface.co/models/${HF_MODEL}`;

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

/**
 * Obtiene embedding numérico mediante Hugging Face Inference API (modelo CLIP ViT-B/32)
 */
export async function getEmbeddingFromHuggingFace({ text, imageUrl, imageBase64, imageBuffer }) {
    const apiKey = process.env.HUGGINGFACE_API_KEY;

    if (!apiKey || apiKey === 'hf_your_free_huggingface_api_token') {
        return generateFallbackEmbedding(text || imageUrl || 'fallback_seed', 512);
    }

    try {
        let response;

        if (imageBuffer || imageBase64 || imageUrl) {
            let binaryData = imageBuffer;

            if (!binaryData && imageBase64) {
                const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
                binaryData = Buffer.from(cleanBase64, 'base64');
            } else if (!binaryData && imageUrl) {
                const imgRes = await fetch(imageUrl);
                if (!imgRes.ok) {
                    throw new Error(`No se pudo descargar la imagen desde: ${imageUrl}`);
                }
                binaryData = await imgRes.arrayBuffer();
            }

            response = await fetch(HF_API_URL, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${apiKey}`,
                    'Content-Type': 'application/octet-stream',
                    'x-wait-for-model': 'true',
                },
                body: binaryData,
            });
        } else if (text) {
            response = await fetch(HF_API_URL, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${apiKey}`,
                    'Content-Type': 'application/json',
                    'x-wait-for-model': 'true',
                },
                body: JSON.stringify({
                    inputs: text,
                    options: { wait_for_model: true },
                }),
            });
        } else {
            throw new Error('Debe proporcionar al menos una imagen o un texto descriptivo.');
        }

        if (!response.ok) {
            const errorDetails = await response.text();
            throw new Error(`Error en API Hugging Face (${response.status}): ${errorDetails}`);
        }

        const data = await response.json();
        let embedding = Array.isArray(data[0]) ? data[0] : data;

        if (!Array.isArray(embedding) || typeof embedding[0] !== 'number') {
            return generateFallbackEmbedding(text || 'fallback', 512);
        }

        return embedding;
    } catch (error) {
        console.warn('⚠️ [aiService] Error en Hugging Face API, usando vector de respaldo determinista:', error.message);
        return generateFallbackEmbedding(text || imageUrl || 'fallback_vector', 512);
    }
}

/**
 * Redacción de la justificación técnica mediante Google Gemini (IA Generativa)
 * Redacta exactamente un párrafo de 3 líneas justificando al artista, técnica y zona anatómica.
 */
export async function generateGeminiTechnicalReview({
    ideaText,
    tatuadorNombre,
    estiloNombre,
    zonaCuerpo,
    similitudScore
}) {
    const geminiKey = process.env.GEMINI_API_KEY;

    // Si no hay clave de Gemini o es el placeholder de ejemplo, utilizar reseña técnica determinista
    if (!geminiKey || geminiKey === 'your_gemini_api_key_here') {
        return buildJustificationReview({
            tatuadorNombre,
            estiloNombre,
            zonaCuerpo,
            score: similitudScore,
        });
    }

    try {
        const genAI = new GoogleGenerativeAI(geminiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        const prompt = `Actúa como Curador Artístico Senior del estudio de tatuajes Chakana Ink.
Tu objetivo es redactar exactamente un párrafo de 3 líneas explicando con criterio técnico por qué el tatuador ${tatuadorNombre} y el estilo ${estiloNombre} son ideales para el cliente en la zona anatómica "${zonaCuerpo || 'la zona seleccionada'}".

Datos del análisis:
- Idea del cliente: "${ideaText || 'Diseño de autor personalizado'}".
- Tatuador recomendado: ${tatuadorNombre}.
- Estilo ganador: ${estiloNombre}.
- Zona anatómica: ${zonaCuerpo}.
- Coincidencia estética CLIP: ${Math.round((similitudScore || 0.90) * 100)}%.

Condiciones imperativas:
- Redacta exactamente 3 líneas de texto corrido.
- Menciona expresamente el nombre de ${tatuadorNombre}, el estilo ${estiloNombre} y la zona anatómica "${zonaCuerpo}".
- Tono técnico, seguro y profesional de estudio de autor (menciona contrastes, agujas, volumen o flujo anatómico).
- No agregues introducciones, viñetas ni despedidas, únicamente el párrafo de 3 líneas.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text()?.trim();

        if (text) {
            return text;
        }
    } catch (error) {
        console.warn('⚠️ [aiService] Error al generar justificación con Google Gemini, usando fallback técnico:', error.message);
    }

    return buildJustificationReview({
        tatuadorNombre,
        estiloNombre,
        zonaCuerpo,
        score: similitudScore,
    });
}

/**
 * Construye la reseña técnica justificada citando la técnica del artista y la zona anatómica seleccionada.
 */
export function buildJustificationReview({ tatuadorNombre, estiloNombre, zonaCuerpo, score }) {
    const zonaTexto = zonaCuerpo ? `en ${zonaCuerpo.toLowerCase()}` : 'en la zona anatómica elegida';
    const percent = Math.round((score || 0.90) * 100);

    if ((tatuadorNombre || '').toLowerCase().includes('stev')) {
        if ((estiloNombre || '').toLowerCase().includes('neotradicional')) {
            return `Te sugerimos a Stev Black debido a su dominio en la técnica Neotradicional, trazo de alto calibre y contraste de sombras en composiciones anatómicas ${zonaTexto}, con un ${percent}% de afinidad estética con tu referencia.`;
        } else {
            return `Te sugerimos a Stev Black por su especialización en Blackwork de alto impacto, geometría sagrada y tramas oscuras sólidas adaptadas ${zonaTexto}, alcanzando un ${percent}% de coincidencia con tu idea.`;
        }
    } else {
        if ((estiloNombre || '').toLowerCase().includes('fine line')) {
            return `Te sugerimos a Josué Ink por su precisión milimétrica en la técnica Fine Line y micro-ilustraciones con aguja 1RL, logrando trazos ultrafinos, elegancia y delicadeza botánica ${zonaTexto} con un ${percent}% de coincidencia.`;
        } else {
            return `Te sugerimos a Josué Ink debido a su virtuosismo en Realismo en sombras (Black & Grey), logrando texturas fotográficas continuas y volumen que armonizan con la anatomía ${zonaTexto} con un ${percent}% de afinidad.`;
        }
    }
}

/**
 * SERVICIO DE IA HÍBRIDA: Hugging Face (CLIP) + Google Gemini
 * A) Llama a portfolioRepository.getPortfolioByZone(zona_cuerpo).
 * B) Si el array está vacío, lanza un error controlado: "No tenemos obras registradas en esa zona aún."
 * C) Pide el vector a Hugging Face para la entrada del usuario.
 * D) Calcula la similitud cosenoidal SOLO sobre el array filtrado. Toma el Top 3 y el artista principal.
 * E) Pasa el resultado a Google Gemini para redactar un párrafo de 3 líneas justificando artista, técnica y zona.
 * F) Retorna el Top 3 de imágenes, el artista y la reseña de Gemini.
 */
export async function recommendStylesAndArtists({ text, imageUrl, imageBase64, zona_cuerpo, topNStyles = 3 }) {
    // A) Obtener catálogo estrictamente perteneciente a la zona anatómica
    const catalogPieces = await portfolioRepository.getPortfolioByZone(zona_cuerpo);

    // B) Si el array está vacío, lanza error controlado
    if (!catalogPieces || catalogPieces.length === 0) {
        const error = new Error('No tenemos obras registradas en esa zona aún.');
        error.statusCode = 404;
        throw error;
    }

    // C) Solicitar vector numérico a Hugging Face (CLIP)
    const queryVector = await getEmbeddingFromHuggingFace({ text, imageUrl, imageBase64 });

    // D) Calcular similitud cosenoidal SOLO sobre las obras de la zona filtrada
    const scoredPieces = catalogPieces.map((piece) => {
        let pieceVector = piece.embedding_vectorial;
        if (!pieceVector || (Array.isArray(pieceVector) && pieceVector.length === 0)) {
            pieceVector = generateFallbackEmbedding(piece.titulo + ' ' + (piece.zona_cuerpo || ''), 512);
        } else {
            pieceVector = parseVector(pieceVector);
        }

        let score = 0;
        try {
            score = calculateCosineSimilarity(queryVector, pieceVector);
        } catch (simError) {
            score = 0;
        }

        return {
            ...piece,
            similitud_score: parseFloat(score.toFixed(4)),
        };
    });

    // Ordenar de mayor a menor similitud cosenoidal
    scoredPieces.sort((a, b) => b.similitud_score - a.similitud_score);

    // Agrupar por estilos
    const stylesMap = new Map();

    for (const piece of scoredPieces) {
        if (!stylesMap.has(piece.estilo_id)) {
            stylesMap.set(piece.estilo_id, {
                estilo_id: piece.estilo_id,
                nombre_estilo: piece.nombre_estilo,
                scores: [],
                obras: [],
                tatuadores_count: {},
            });
        }

        const entry = stylesMap.get(piece.estilo_id);
        entry.scores.push(piece.similitud_score);
        entry.obras.push({
            id: piece.portafolio_id,
            titulo: piece.titulo,
            imagen_url: piece.imagen_url,
            zona_cuerpo: piece.zona_cuerpo,
            tatuador_id: piece.tatuador_id,
            tatuador_nombre: piece.tatuador_nombre,
            score: piece.similitud_score,
        });

        entry.tatuadores_count[piece.tatuador_id] = (entry.tatuadores_count[piece.tatuador_id] || 0) + 1;
    }

    // Ranking de estilos
    const rankedStyles = Array.from(stylesMap.values()).map((item) => {
        const maxScore = Math.max(...item.scores);
        const avgScore = item.scores.reduce((sum, val) => sum + val, 0) / item.scores.length;
        const combinedAffinity = parseFloat((maxScore * 0.7 + avgScore * 0.3).toFixed(4));

        return {
            estilo_id: item.estilo_id,
            nombre_estilo: item.nombre_estilo,
            afinidad_score: combinedAffinity,
            similitud_maxima: parseFloat(maxScore.toFixed(4)),
            obras_coincidentes: item.obras.length,
            tatuadores_trabajos: item.tatuadores_count,
            mejor_obra: item.obras[0],
        };
    });

    rankedStyles.sort((a, b) => b.afinidad_score - a.afinidad_score);
    const top3Estilos = rankedStyles.slice(0, topNStyles);

    let tatuadorRecomendado = null;
    let estiloGanadorNombre = top3Estilos[0]?.nombre_estilo || 'Neotradicional';
    let topScore = top3Estilos[0]?.afinidad_score || 0.90;

    if (top3Estilos.length > 0) {
        const estiloGanador = top3Estilos[0];
        const counts = estiloGanador.tatuadores_trabajos;

        let bestTatuadorId = null;
        let maxTrabajos = -1;

        for (const [tatuadorId, cantidad] of Object.entries(counts)) {
            if (cantidad > maxTrabajos) {
                maxTrabajos = cantidad;
                bestTatuadorId = tatuadorId;
            }
        }

        const obraDelTatuador = scoredPieces.find(
            (p) => p.estilo_id === estiloGanador.estilo_id && p.tatuador_id === bestTatuadorId
        ) || scoredPieces[0];

        if (obraDelTatuador) {
            const actualArtistId = bestTatuadorId || obraDelTatuador.tatuador_id;
            const isStev = (obraDelTatuador.tatuador_nombre || '').toLowerCase().includes('stev') ||
                           actualArtistId === '22222222-2222-2222-2222-222222222222';
            
            const avatar = isStev ? '/img/tatuadorstevblack.jpeg' : '/img/adtatuadorjosuink.jpeg';

            // Obras similares del tatuador filtradas ESTRICTAMENTE por la zona anatómica
            const obrasSimilaresTatuador = scoredPieces
                .filter((p) => p.tatuador_id === actualArtistId)
                .slice(0, 3)
                .map((p) => ({
                    id: p.portafolio_id,
                    titulo: p.titulo,
                    descripcion: p.descripcion,
                    imagen_url: p.imagen_url,
                    estilo_nombre: p.nombre_estilo,
                    zona_cuerpo: p.zona_cuerpo || zona_cuerpo || 'Zona seleccionada',
                    similitud_score: p.similitud_score,
                }));

            tatuadorRecomendado = {
                tatuador_id: actualArtistId,
                nombre: obraDelTatuador.tatuador_nombre || (isStev ? 'Stev Black' : 'Josué Ink'),
                avatar,
                email: isStev ? 'stev.black@chakanaink.com' : 'josue.ink@chakanaink.com',
                telefono: isStev ? '+593 98 411 2233' : '+593 98 155 6677',
                estilo_especialidad: estiloGanador.nombre_estilo,
                total_obras_en_estilo: maxTrabajos > 0 ? maxTrabajos : 1,
                score_obra_destacada: obraDelTatuador.similitud_score,
                obras_similares: obrasSimilaresTatuador,
                obra_referencia: {
                    id: obraDelTatuador.portafolio_id,
                    titulo: obraDelTatuador.titulo,
                    imagen_url: obraDelTatuador.imagen_url,
                },
            };
        }
    }

    // Top 3 de imágenes con mayor similitud en esa zona anatómica
    const top3ObrasSimilares = (tatuadorRecomendado?.obras_similares && tatuadorRecomendado.obras_similares.length > 0)
        ? tatuadorRecomendado.obras_similares
        : scoredPieces.slice(0, 3).map((p) => ({
            id: p.portafolio_id,
            titulo: p.titulo,
            descripcion: p.descripcion,
            imagen_url: p.imagen_url,
            estilo_nombre: p.nombre_estilo,
            zona_cuerpo: p.zona_cuerpo,
            similitud_score: p.similitud_score,
        }));

    // E) Justificación técnica dinámica redactada por Google Gemini
    const resenaGemini = await generateGeminiTechnicalReview({
        ideaText: text || imageUrl || 'Diseño de tatuaje personalizado',
        tatuadorNombre: tatuadorRecomendado?.nombre || 'Stev Black',
        estiloNombre: estiloGanadorNombre,
        zonaCuerpo: zona_cuerpo,
        similitudScore: topScore,
    });

    // F) Retorno completo
    return {
        query_input: {
            tipo: text ? 'texto' : 'imagen',
            contenido: text || imageUrl || 'imagen_enviada',
            zona_cuerpo: zona_cuerpo || null,
        },
        modelo_ia: HF_MODEL,
        motor_generativo: 'google/gemini-1.5-flash',
        top_3_estilos: top3Estilos,
        tatuador_recomendado: tatuadorRecomendado,
        obras_similares_tatuador: top3ObrasSimilares,
        resena_justificada: resenaGemini,
        justificacion_ia: resenaGemini,
    };
}

export default {
    calculateCosineSimilarity,
    parseVector,
    generateFallbackEmbedding,
    getEmbeddingFromHuggingFace,
    generateGeminiTechnicalReview,
    buildJustificationReview,
    recommendStylesAndArtists,
};

