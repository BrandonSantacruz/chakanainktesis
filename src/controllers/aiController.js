import { recommendStylesAndArtists, getEmbeddingFromHuggingFace } from '../services/aiService.js';

export const AIController = {
    /**
     * POST /api/v1/ai/recomendar
     * Controlador del semáforo de entrada y gestión de recomendaciones híbridas
     */
    async getRecommendation(req, res, next) {
        try {
            const { descripcion, texto, imagen_url, imagen_base64, zona_cuerpo, top } = req.body;
            const textInput = (descripcion || texto || '').trim();

            // Semáforo de entrada estricto: rechaza DE INMEDIATO peticiones vacías sin consultar BD ni IA
            if (!textInput && !imagen_url && !imagen_base64) {
                return res.status(400).json({
                    success: false,
                    message:
                        'Por favor especifica los detalles de tu diseño en la descripción o sube una imagen de referencia antes de analizar con la IA.',
                });
            }

            const recommendation = await recommendStylesAndArtists({
                text: textInput || null,
                imageUrl: imagen_url || null,
                imageBase64: imagen_base64 || null,
                zona_cuerpo: zona_cuerpo || null,
                topNStyles: top ? Number(top) : 3,
            });

            return res.status(200).json({
                success: true,
                message: 'Recomendación generada exitosamente con el motor de IA híbrido',
                data: recommendation,
            });
        } catch (error) {
            if (error.message === 'No tenemos obras registradas en esa zona aún.') {
                return res.status(404).json({
                    success: false,
                    message: error.message,
                });
            }
            next(error);
        }
    },

    /**
     * Alias compatible con tests de integración existentes
     */
    async recommend(req, res, next) {
        const { descripcion, texto, imagen_url, imagen_base64 } = req.body;
        const textInput = (descripcion || texto || '').trim();
        if (!textInput && !imagen_url && !imagen_base64) {
            return res.status(400).json({
                success: false,
                message:
                    'Por favor especifica los detalles de tu diseño en la descripción o sube una imagen de referencia antes de analizar con la IA. (Debe enviar al menos una descripción o imagen de referencia).',
            });
        }
        return AIController.getRecommendation(req, res, next);
    },

    /**
     * POST /api/v1/ai/embedding
     * Endpoint utilitario para extraer directamente el vector de una imagen o texto
     */
    async extractEmbedding(req, res, next) {
        try {
            const { texto, descripcion, imagen_url, imagen_base64 } = req.body;
            const textInput = (texto || descripcion || '').trim();

            if (!textInput && !imagen_url && !imagen_base64) {
                return res.status(400).json({
                    success: false,
                    message: 'Debe proveer texto o imagen para generar el embedding.',
                });
            }

            const embedding = await getEmbeddingFromHuggingFace({
                text: textInput || null,
                imageUrl: imagen_url || null,
                imageBase64: imagen_base64 || null,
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
