import { CotizacionModel } from '../models/cotizacion.model.js';
import { SolicitudModel } from '../models/solicitud.model.js';

export const CotizacionesController = {
    /**
     * POST /api/v1/cotizaciones (TATUADOR y ADMIN)
     */
    async create(req, res, next) {
        try {
            const { solicitud_id, precio_estimado, numero_sesiones, observaciones_tecnicas } = req.body;

            const tatuador_id = req.user.rol === 'TATUADOR' ? req.user.id : (req.body.tatuador_id || req.user.id);

            if (!solicitud_id || precio_estimado === undefined) {
                return res.status(400).json({
                    success: false,
                    message: 'solicitud_id y precio_estimado son obligatorios',
                });
            }

            const nuevaCotizacion = await CotizacionModel.create({
                solicitud_id,
                tatuador_id,
                precio_estimado: Number(precio_estimado),
                numero_sesiones: numero_sesiones ? Number(numero_sesiones) : 1,
                observaciones_tecnicas,
            });

            return res.status(201).json({
                success: true,
                message: 'Cotización emitida exitosamente. El estado de la solicitud pasó a COTIZADO.',
                data: nuevaCotizacion,
            });
        } catch (error) {
            next(error);
        }
    },

    /**
     * GET /api/v1/cotizaciones/:id (TATUADOR y ADMIN)
     */
    async getById(req, res, next) {
        try {
            const { id } = req.params;
            const cotizacion = await CotizacionModel.findById(id);
            if (!cotizacion) {
                return res.status(404).json({ success: false, message: 'Cotización no encontrada' });
            }
            return res.status(200).json({ success: true, data: cotizacion });
        } catch (error) {
            next(error);
        }
    },

    /**
     * GET /api/v1/cotizaciones/mis-cotizaciones (TATUADOR)
     */
    async getMyQuotes(req, res, next) {
        try {
            const cotizaciones = await CotizacionModel.findAllByTatuador(req.user.id);
            return res.status(200).json({
                success: true,
                count: cotizaciones.length,
                data: cotizaciones,
            });
        } catch (error) {
            next(error);
        }
    },
};

