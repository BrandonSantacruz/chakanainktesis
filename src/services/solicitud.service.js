import { SolicitudModel } from '../models/solicitud.model.js';
import { generateUniqueTrackingCode, isValidTrackingCode } from '../utils/codeGenerator.js';

export const SolicitudService = {
    /**
     * Procesa y crea una nueva solicitud de cliente asignándole un código único
     */
    async createSolicitud(data) {
        const { nombre_cliente, contacto_cliente, descripcion_idea, zona_cuerpo, tamano_cm } = data;

        if (!nombre_cliente || !contacto_cliente || !descripcion_idea || !zona_cuerpo || !tamano_cm) {
            const err = new Error('Todos los campos básicos son obligatorios (nombre, contacto, idea, zona, tamaño)');
            err.statusCode = 400;
            throw err;
        }

        // Generar código único alfanumérico verificado contra la BD
        const codigo_seguimiento = await generateUniqueTrackingCode('CHK', 4);

        const nuevaSolicitud = await SolicitudModel.create({
            ...data,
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

