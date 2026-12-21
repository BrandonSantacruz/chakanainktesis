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

            if (!solicitud_id || typeof precio_estimado === 'boolean' || precio_estimado === null || precio_estimado === '' || !Number.isFinite(Number(precio_estimado)) || Number(precio_estimado) < 1) {
                return res.status(400).json({
                    success: false,
                    message: 'La solicitud y un precio válido de al menos 1 son obligatorios.',
                });
            }
            if (numero_sesiones != null && (!Number.isInteger(Number(numero_sesiones)) || Number(numero_sesiones) < 1)) {
                return res.status(400).json({ success: false, message: 'El número de sesiones debe ser un entero positivo.' });
            }

            if (req.user.rol === 'TATUADOR' && !(await SolicitudModel.isAssignedToArtist(solicitud_id, req.user.id))) {
                return res.status(403).json({ success: false, message: 'Solo puedes cotizar solicitudes asignadas a tu perfil.' });
            }

            const nuevaCotizacion = await CotizacionModel.create({
                solicitud_id,
                tatuador_id,
                actor_user_id: req.user.id,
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

    async update(req, res, next) {
        try {
            const precio = Number(req.body.precio_estimado);
            const sesiones = Number(req.body.numero_sesiones ?? 1);
            if (req.body.precio_estimado == null || typeof req.body.precio_estimado === 'boolean' || req.body.precio_estimado === '' || !Number.isFinite(precio) || precio < 1 || !Number.isInteger(sesiones) || sesiones < 1) {
                return res.status(400).json({ success: false, message: 'El precio y el número de sesiones no son válidos.' });
            }
            const updated = await CotizacionModel.update({
                id: req.params.id, actor_user_id: req.user.id,
                tatuador_id: req.user.rol === 'TATUADOR' ? req.user.id : null,
                precio_estimado: precio, numero_sesiones: sesiones,
                observaciones_tecnicas: req.body.observaciones_tecnicas,
            });
            return res.status(200).json({ success: true, message: 'Cotización actualizada.', data: updated });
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
            const cotizacion = await CotizacionModel.findById(id, req.user.rol === 'TATUADOR' ? req.user.id : null);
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

