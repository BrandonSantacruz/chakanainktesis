import { EstiloModel } from '../models/estilo.model.js';

export const EstilosController = {
    /**
     * GET /api/v1/estilos (Público)
     */
    async getAll(req, res, next) {
        try {
            const estilos = await EstiloModel.findAll();
            return res.status(200).json({
                success: true,
                count: estilos.length,
                data: estilos,
            });
        } catch (error) {
            next(error);
        }
    },

    /**
     * POST /api/v1/estilos (Solo ADMIN)
     */
    async create(req, res, next) {
        try {
            const { nombre_estilo, descripcion, imagen_ejemplo_url } = req.body;
            if (!nombre_estilo || !descripcion || !imagen_ejemplo_url) {
                return res.status(400).json({
                    success: false,
                    message: 'nombre_estilo, descripcion e imagen_ejemplo_url son obligatorios',
                });
            }

            const nuevoEstilo = await EstiloModel.create(req.body);
            return res.status(201).json({
                success: true,
                message: 'Estilo creado exitosamente',
                data: nuevoEstilo,
            });
        } catch (error) {
            next(error);
        }
    },
};

