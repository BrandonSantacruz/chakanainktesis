import { CitaModel } from '../models/cita.model.js';
import { CotizacionModel } from '../models/cotizacion.model.js';

export const AgendaService = {
    /**
     * Agenda una nueva cita verificando que no exista solapamiento de horario
     */
    async scheduleAppointment({ cotizacion_id, tatuador_id, actor_user_id, fecha_hora, duracion_estimada_minutos = 180, notas_cita }) {
        if (!cotizacion_id || !tatuador_id || !fecha_hora) {
            const err = new Error('cotizacion_id, tatuador_id y fecha_hora son campos requeridos');
            err.statusCode = 400;
            throw err;
        }

        const cotizacion = await CotizacionModel.findById(cotizacion_id);
        if (!cotizacion) {
            const err = new Error('La cotización indicada no existe');
            err.statusCode = 404;
            throw err;
        }

        // Verificar si la fecha es en el pasado
        const appointmentDate = new Date(fecha_hora);
        if (!Number.isFinite(appointmentDate.getTime()) || appointmentDate <= new Date()) {
            const err = new Error('No es posible agendar una cita en una fecha u hora pasada');
            err.statusCode = 400;
            throw err;
        }
        if (!Number.isInteger(Number(duracion_estimada_minutos)) || Number(duracion_estimada_minutos) <= 0) {
            const err = new Error('La duración debe ser un número entero positivo de minutos.');
            err.statusCode = 400;
            throw err;
        }

        // Detección de colisiones de agenda
        const hasCollision = await CitaModel.checkCollision(
            tatuador_id,
            fecha_hora,
            duracion_estimada_minutos
        );

        if (hasCollision) {
            const err = new Error('El tatuador seleccionado ya cuenta con una cita programada en ese rango horario');
            err.statusCode = 409; // Conflicto
            throw err;
        }

        const nuevaCita = await CitaModel.create({
            cotizacion_id,
            tatuador_id,
            actor_user_id,
            fecha_hora,
            duracion_estimada_minutos,
            notas_cita,
        });

        return nuevaCita;
    },
};

