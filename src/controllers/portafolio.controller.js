import { PortafolioModel } from '../models/portafolio.model.js';

export const PortafolioController = {
    /**
     * GET /api/v1/portafolio (Público)
     */
    async getAll(req, res, next) {
        try {
            const { tatuador_id, estilo_id, limit, offset } = req.query;
            const items = await PortafolioModel.findAll({
                tatuadorId: tatuador_id,
                estiloId: estilo_id,
                limit: limit ? Number(limit) : 50,
                offset: offset ? Number(offset) : 0,
            });

            return res.status(200).json({
                success: true,
                count: items.length,
                data: items,
            });
        } catch (error) {
            next(error);
        }
    },

    /**
     * GET /api/v1/portafolio/:id (Público)
     */
    async getById(req, res, next) {
        try {
            const { id } = req.params;
            const item = await PortafolioModel.findById(id);
            if (!item) {
                return res.status(404).json({ success: false, message: 'Obra no encontrada' });
            }
            return res.status(200).json({ success: true, data: item });
        } catch (error) {
            next(error);
        }
    },

    /**
     * POST /api/v1/portafolio/buscar-similar (Público)
     * Busca por vector de embedding (pgvector)
     */
    async searchSimilar(req, res, next) {
        try {
            const { embedding, limit } = req.body;
            if (!embedding) {
                return res.status(400).json({
                    success: false,
                    message: 'El campo embedding (array de números) es requerido',
                });
            }

            const results = await PortafolioModel.searchSimilar(embedding, limit ? Number(limit) : 4);
            return res.status(200).json({
                success: true,
                count: results.length,
                data: results,
            });
        } catch (error) {
            next(error);
        }
    },

    /**
     * POST /api/v1/portafolio (TATUADOR y ADMIN)
     */
    async create(req, res, next) {
        try {
            const { estilo_id, titulo, descripcion, imagen_url, embedding_vectorial } = req.body;

            // Si es tatuador, forzamos su propio ID
            const tatuador_id = req.user.rol === 'TATUADOR' ? req.user.id : (req.body.tatuador_id || req.user.id);

            if (!estilo_id || !titulo || !imagen_url) {
                return res.status(400).json({
                    success: false,
                    message: 'estilo_id, titulo e imagen_url son campos obligatorios',
                });
            }

            const nuevaPieza = await PortafolioModel.create({
                tatuador_id,
                actor_user_id: req.user.id,
                estilo_id,
                titulo,
                descripcion,
                imagen_url,
                embedding_vectorial,
            });

            return res.status(201).json({
                success: true,
                message: 'Obra agregada exitosamente al portafolio',
                data: nuevaPieza,
            });
        } catch (error) {
            next(error);
        }
    },

    async update(req, res, next) {
        try {
            const { estilo_id, titulo, descripcion, imagen_url, embedding_vectorial } = req.body;
            if (!estilo_id || !titulo || !imagen_url) {
                return res.status(400).json({ success: false, message: 'estilo_id, titulo e imagen_url son campos obligatorios' });
            }
            const item = await PortafolioModel.update({
                id: req.params.id, actor_user_id: req.user.id,
                owner_artist_id: req.user.rol === 'TATUADOR' ? req.user.id : null,
                estilo_id, titulo, descripcion, imagen_url, embedding_vectorial,
            });
            return res.status(200).json({ success: true, message: 'Obra actualizada en el portafolio.', data: item });
        } catch (error) {
            next(error);
        }
    },
};

