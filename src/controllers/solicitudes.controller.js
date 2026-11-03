import { SolicitudService } from '../services/solicitud.service.js';
import { SolicitudModel } from '../models/solicitud.model.js';

export const SolicitudesController = {
    /**
     * Endpoint PÚBLICO: Cliente envía solicitud sin registrarse
     * POST /api/v1/solicitudes
     */
    async create(req, res, next) {
        try {
            const nuevaSolicitud = await SolicitudService.createSolicitud(req.body);
            return res.status(201).json({
                success: true,
                message: 'Solicitud enviada exitosamente. Guarda tu código de seguimiento.',
                data: {
                    codigo_seguimiento: nuevaSolicitud.codigo_seguimiento,
                    nombre_cliente: nuevaSolicitud.nombre_cliente,
                    estado: nuevaSolicitud.estado,
                    fecha_creacion: nuevaSolicitud.fecha_creacion,
                },
            });
        } catch (error) {
            next(error);
        }
    },

    /**
     * Endpoint PÚBLICO: Consulta por código alfanumérico (ej: CHK-8592)
     * GET /api/v1/solicitudes/seguimiento/:codigo
     */
    async trackByCode(req, res, next) {
        try {
            const { codigo } = req.params;
            const solicitud = await SolicitudService.getTrackingInfo(codigo);
            return res.status(200).json({
                success: true,
                data: solicitud,
            });
        } catch (error) {
            next(error);
        }
    },

    /**
     * Endpoint PROTEGIDO (ADMIN y TATUADOR): Listar solicitudes
     * GET /api/v1/solicitudes
     */
    async getAll(req, res, next) {
        try {
            const { estado, limit, offset } = req.query;
            const solicitudes = await SolicitudService.listForUser(req.user, {
                estado,
                limit: limit ? Number(limit) : 50,
                offset: offset ? Number(offset) : 0,
            });

            return res.status(200).json({
                success: true,
                count: solicitudes.length,
                data: solicitudes,
            });
        } catch (error) {
            next(error);
        }
    },

    /**
     * Endpoint PROTEGIDO (ADMIN y TATUADOR): Actualizar estado
     * PATCH /api/v1/solicitudes/:id/estado
     */
    async updateStatus(req, res, next) {
        try {
            const { id } = req.params;
            const { estado } = req.body;

            const validStates = ['PENDIENTE', 'COTIZADO', 'CITADO', 'RECHAZADO'];
            if (!validStates.includes(estado)) {
                return res.status(400).json({
                    success: false,
                    message: `Estado inválido. Valores permitidos: [${validStates.join(', ')}]`,
                });
            }

            const updated = await SolicitudModel.updateStatus(id, estado);
            if (!updated) {
                return res.status(404).json({ success: false, message: 'Solicitud no encontrada' });
            }

            return res.status(200).json({
                success: true,
                message: 'Estado de solicitud actualizado',
                data: updated,
            });
        } catch (error) {
            next(error);
        }
    },

    /**
     * Endpoint PROTEGIDO (Solo ADMIN): Asignar tatuador a la solicitud
     * PATCH /api/v1/solicitudes/:id/asignar
     */
    async assignArtist(req, res, next) {
        try {
            const { id } = req.params;
            const { tatuador_id } = req.body;

            if (!tatuador_id) {
                return res.status(400).json({ success: false, message: 'tatuador_id es requerido' });
            }

            const updated = await SolicitudModel.assignTattooArtist(id, tatuador_id);
            if (!updated) {
                return res.status(404).json({ success: false, message: 'Solicitud no encontrada' });
            }

            return res.status(200).json({
                success: true,
                message: 'Tatuador asignado a la solicitud',
                data: updated,
            });
        } catch (error) {
            next(error);
        }
    },
};

