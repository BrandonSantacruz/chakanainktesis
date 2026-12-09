import { Router } from 'express';
import { ArtistAvailabilityModel } from '../models/artistAvailability.model.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';

const router = Router({ mergeParams: true });
router.use(authenticateToken);

function authorizeArtist(req, res, next) {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(req.params.id)) {
        return res.status(400).json({ success: false, message: 'El identificador del artista no tiene un formato válido.' });
    }
    if (req.user.rol === 'ADMIN' || (req.user.rol === 'TATUADOR' && req.user.id === req.params.id)) return next();
    return res.status(403).json({ success: false, message: 'No tienes permiso para consultar o editar la disponibilidad de este artista.' });
}

router.get('/', authorizeArtist, async (req, res, next) => {
    try {
        if (!(await ArtistAvailabilityModel.artistExists(req.params.id))) {
            return res.status(404).json({ success: false, message: 'No se encontró un tatuador activo con ese identificador.' });
        }
        const availability = await ArtistAvailabilityModel.findForArtist(req.params.id);
        return res.status(200).json({ success: true, count: availability.length, data: availability });
    } catch (error) {
        next(error);
    }
});

router.put('/', authorizeArtist, async (req, res, next) => {
    try {
        const { availability } = req.body;
        const schedule = Array.isArray(availability) ? availability : req.body;
        if (!Array.isArray(schedule)) {
            return res.status(400).json({ success: false, message: 'availability debe ser una lista de horarios.' });
        }
        const days = new Set();
        for (const day of schedule) {
            if (!day || typeof day !== 'object') {
                return res.status(400).json({ success: false, message: 'Cada horario debe ser un objeto válido.' });
            }
            const validDay = Number.isInteger(day.day_of_week) && day.day_of_week >= 0 && day.day_of_week <= 6;
            const validTime = (value) => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(value);
            const toSeconds = (value) => value.split(':').map(Number).reduce((total, part) => total * 60 + part, 0);
            if (!validDay || !validTime(day.start_time) || !validTime(day.end_time) || toSeconds(day.end_time) <= toSeconds(day.start_time) || typeof day.is_available !== 'boolean') {
                return res.status(400).json({ success: false, message: 'Cada horario debe incluir día (0–6), horas válidas e is_available booleano.' });
            }
            if (days.has(day.day_of_week)) {
                return res.status(400).json({ success: false, message: 'No se permiten días de la semana duplicados.' });
            }
            days.add(day.day_of_week);
        }

        const saved = await ArtistAvailabilityModel.replaceForArtist(req.params.id, schedule);
        return res.status(200).json({ success: true, message: 'Disponibilidad del artista actualizada.', data: saved });
    } catch (error) {
        next(error);
    }
});

export default router;
