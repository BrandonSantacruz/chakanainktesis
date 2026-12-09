import { AgendaService } from '../services/agenda.service.js';
import { CitaModel } from '../models/cita.model.js';
import { CotizacionModel } from '../models/cotizacion.model.js';

export const CitasController = {
    /**
     * POST /api/v1/citas (ADMIN y TATUADOR)
     */
    async create(req, res, next) {
        try {
            const { cotizacion_id, fecha_hora, duracion_estimada_minutos, notas_cita } = req.body;

            if (req.user.rol === 'TATUADOR') {
                const ownedQuote = await CotizacionModel.findById(cotizacion_id, req.user.id);
                if (!ownedQuote) {
                    return res.status(403).json({ success: false, message: 'Solo puedes agendar cotizaciones asignadas a tu perfil.' });
                }
            }

            const tatuador_id = req.user.rol === 'TATUADOR' ? req.user.id : (req.body.tatuador_id || req.user.id);

            const nuevaCita = await AgendaService.scheduleAppointment({
                cotizacion_id,
                tatuador_id,
                actor_user_id: req.user.id,
                fecha_hora,
                duracion_estimada_minutos: duracion_estimada_minutos ? Number(duracion_estimada_minutos) : 180,
                notas_cita,
            });

            return res.status(201).json({
                success: true,
                message: 'Cita agendada exitosamente. Solicitud actualizada a CITADO.',
                data: nuevaCita,
            });
        } catch (error) {
            next(error);
        }
    },

    /**
     * GET /api/v1/citas/agenda (TATUADOR y ADMIN)
     */
    async getAgenda(req, res, next) {
        try {
            const { fecha_inicio, solo_programadas } = req.query;

            // Si es tatuador, consulta su agenda. Si es admin, puede consultar la de cualquiera pasando tatuador_id por query
            const targetTatuadorId = req.user.rol === 'TATUADOR' 
                ? req.user.id 
                : (req.query.tatuador_id || req.user.id);

            const citas = await CitaModel.findByTatuador(targetTatuadorId, {
                fechaInicio: fecha_inicio || null,
                soloProgramadas: solo_programadas !== 'false',
            });

            return res.status(200).json({
                success: true,
                count: citas.length,
                data: citas,
            });
        } catch (error) {
            next(error);
        }
    },

    /**
     * PATCH /api/v1/citas/:id/estado (TATUADOR y ADMIN)
     */
    async updateStatus(req, res, next) {
        try {
            const { id } = req.params;
            const { estado_cita } = req.body;

            const validStates = ['PROGRAMADA', 'COMPLETADA', 'CANCELADA'];
            if (!validStates.includes(estado_cita)) {
                return res.status(400).json({
                    success: false,
                    message: `Estado de cita inválido. Valores permitidos: [${validStates.join(', ')}]`,
                });
            }

            const updated = await CitaModel.updateStatus(
                id,
                estado_cita,
                req.user.rol === 'TATUADOR' ? req.user.id : null,
                req.user.id
            );
            if (!updated) {
                return res.status(404).json({ success: false, message: 'Cita no encontrada' });
            }

            return res.status(200).json({
                success: true,
                message: 'Estado de cita actualizado exitosamente',
                data: updated,
            });
        } catch (error) {
            next(error);
        }
    },
};

