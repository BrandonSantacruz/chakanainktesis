import { SolicitudModel } from '../models/solicitud.model.js';
import { generateUniqueTrackingCode, isValidTrackingCode } from '../utils/codeGenerator.js';

export function sanitizeEstimatedDate(value) {
    if (typeof value !== 'string' || !value.trim()) return null;
    const dateText = value.trim();
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateText);
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if (year < 1 || month < 1 || month > 12 || day < 1 || day > daysInMonth[month - 1]) return null;
    return dateText;
}

export const SolicitudService = {
    /**
     * Procesa y crea una nueva solicitud de cliente asignándole un código único
     */
    async createSolicitud(data) {
        const safeData = data && typeof data === 'object' ? data : {};
        const { nombre_cliente, contacto_cliente, descripcion_idea, zona_cuerpo, tamano_cm } = safeData;
        const estimatedDate = sanitizeEstimatedDate(safeData.estimated_date ?? safeData.estimatedDate);

        if (!nombre_cliente || !contacto_cliente || !descripcion_idea || !zona_cuerpo || !tamano_cm) {
            const err = new Error('Todos los campos básicos son obligatorios (nombre, contacto, idea, zona, tamaño)');
            err.statusCode = 400;
            throw err;
        }

        // Generar código único alfanumérico verificado contra la BD
        const codigo_seguimiento = await generateUniqueTrackingCode('CHK', 4);

        const nuevaSolicitud = await SolicitudModel.create({
            ...safeData,
            estimated_date: estimatedDate,
            codigo_seguimiento,
        });

        return nuevaSolicitud;
    },

    /**
     * Consulta el estado de una solicitud para el cliente sin cuenta
     */
    async getTrackingInfo(codigo) {
        if (!codigo || !isValidTrackingCode(codigo)) {
            const err = new Error('Formato de código de seguimiento inválido. Debe ser ej: CHK-8592');
            err.statusCode = 400;
            throw err;
        }

        const solicitud = await SolicitudModel.findByTrackingCode(codigo);
        if (!solicitud) {
            const err = new Error(`No se encontró ninguna solicitud asociada al código [${codigo.toUpperCase()}]`);
            err.statusCode = 404;
            throw err;
        }

        return solicitud;
    },

    async approveQuote(codigo) {
        if (!codigo || !isValidTrackingCode(codigo)) {
            const err = new Error('Formato de código de seguimiento inválido. Debe ser ej: CHK-8592');
            err.statusCode = 400;
            throw err;
        }
        return SolicitudModel.approveQuoteByCode(codigo.trim().toUpperCase());
    },

    /**
     * Lista solicitudes aplicando control de acceso por rol
     */
    async listForUser(user, filters = {}) {
        // Si el usuario es TATUADOR, solo ve solicitudes asignadas a él
        if (user.rol === 'TATUADOR') {
            return SolicitudModel.findAll({ ...filters, tatuadorId: user.id });
        }

        // Si es ADMIN, ve todas
        return SolicitudModel.findAll(filters);
    },
};

