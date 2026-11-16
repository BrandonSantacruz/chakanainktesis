import { recommendStylesAndArtists, getEmbeddingFromHuggingFace } from '../services/aiService.js';

export const AIController = {
    /**
     * POST /api/ai/recommend (y alias /api/v1/ai/recomendar)
     * Controlador del semáforo de entrada y gestión de recomendaciones híbridas CLIP + Gemini
     */
    async getRecommendation(req, res, next) {
        try {
            const {
                descripcion,
                texto,
                description,
                text,
                imagen_url,
                imageUrl,
                imagen_base64,
                imageBase64,
                zona_cuerpo,
                zona,
                tamano_cm,
                tamano,
                tamaño,
                top
            } = req.body;

            const textInput = (descripcion || texto || description || text || '').trim();
            const b64 = imagen_base64 || imageBase64 || null;
            const imgUrl = imagen_url || imageUrl || null;
            const bodyZone = (zona_cuerpo || zona || '').trim();
            const bodyTamano = (tamano_cm || tamano || tamaño || '12x8 cm').trim();

            // Semáforo de entrada estricto: rechaza DE INMEDIATO si no hay texto, imagen, ni zona anatómica
            if (!textInput && !imgUrl && !b64 && !bodyZone) {
                return res.status(400).json({
                    success: false,
                    message:
                        'Por favor especifica los detalles de tu diseño en la descripción o sube una imagen de referencia antes de analizar con la IA.',
                    errorMessage:
                        'Por favor especifica los detalles de tu diseño en la descripción o sube una imagen de referencia antes de analizar con la IA.',
                });
            }

            const recommendation = await recommendStylesAndArtists({
                text: textInput || null,
                descripcion: textInput || null,
                imageUrl: imgUrl,
                imagen_url: imgUrl,
                imageBase64: b64,
                imagen_base64: b64,
                zona_cuerpo: bodyZone || null,
                tamano_cm: bodyTamano,
                topNStyles: top ? Number(top) : 3,
            });

            return res.status(200).json({
                success: true,
                message: 'Recomendación generada exitosamente con el motor de IA híbrido',
                match: recommendation.match,
                justificacion: recommendation.justificacion,
                data: recommendation.data || recommendation,
                // Retrocompatibilidad con frontend y tests
                resena_justificada: recommendation.justificacion,
                justificacion_ia: recommendation.justificacion,
                top_3_estilos: recommendation.top_3_estilos,
                tatuador_recomendado: recommendation.tatuador_recomendado,
                obras_similares_tatuador: recommendation.obras_similares_tatuador,
            });
        } catch (error) {
            if (error.statusCode === 400 || error.isGuardianError) {
                return res.status(400).json({
                    success: false,
                    message: error.message,
                    errorMessage: error.message,
                });
            }
            if (error.message === 'No tenemos obras registradas en esa zona aún.' || error.statusCode === 404) {
                return res.status(404).json({
                    success: false,
                    message: error.message,
                    errorMessage: error.message,
                });
            }
            next(error);
        }
    },

    /**
     * Alias compatible con tests de integración existentes
     */
    async recommend(req, res, next) {
        const { descripcion, texto, imagen_url, imagen_base64, zona_cuerpo } = req.body;
        const textInput = (descripcion || texto || '').trim();
        if (!textInput && !imagen_url && !imagen_base64 && !zona_cuerpo) {
            return res.status(400).json({
                success: false,
                message:
                    'Por favor especifica los detalles de tu diseño en la descripción o sube una imagen de referencia antes de analizar con la IA. (Debe enviar al menos una descripción o imagen de referencia).',
                errorMessage:
                    'Por favor especifica los detalles de tu diseño en la descripción o sube una imagen de referencia antes de analizar con la IA. (Debe enviar al menos una descripción o imagen de referencia).',
            });
        }
        return AIController.getRecommendation(req, res, next);
    },

    /**
     * POST /api/v1/ai/embedding o POST /api/ai/embedding
     * Endpoint utilitario para extraer directamente el vector de una imagen o texto
     */
    async extractEmbedding(req, res, next) {
        try {
            const { texto, descripcion, imagen_url, imagen_base64, imageBase64 } = req.body;
            const textInput = (texto || descripcion || '').trim();
            const b64 = imagen_base64 || imageBase64;

            if (!textInput && !imagen_url && !b64) {
                return res.status(400).json({
                    success: false,
                    message: 'Debe proveer texto o imagen para generar el embedding.',
                });
            }

            const embedding = await getEmbeddingFromHuggingFace({
                text: textInput || null,
                imageUrl: imagen_url || null,
                imageBase64: b64 || null,
            });

            return res.status(200).json({
                success: true,
                dimension: embedding.length,
                embedding,
            });
        } catch (error) {
            next(error);
        }
    },
};

export default AIController;
