/**
 * Middleware centralizado de manejo de errores
 */
export const errorHandler = (err, req, res, next) => {
    console.error(`💥 Error en [${req.method}] ${req.url}:`, err);

    if (err.type === 'entity.too.large') {
        return res.status(413).json({ success: false, message: 'La imagen es demasiado grande. El límite de carga es 15 MB.' });
    }

    if (err.code && /^23|^22/.test(err.code)) {
        console.error('❌ Error SQL detallado:', {
            message: err.message,
            code: err.code,
            detail: err.detail,
            constraint: err.constraint,
            table: err.table,
            column: err.column,
        });
        const constraintMessages = {
            '23502': 'Faltan datos obligatorios para guardar la solicitud.',
            '23503': 'El estilo o tatuador seleccionado ya no está disponible. Actualiza el formulario e inténtalo de nuevo.',
            '23505': 'Ya existe un registro con esos datos. Verifica la información e inténtalo de nuevo.',
            '23514': 'La solicitud contiene un valor que no cumple las reglas del sistema. Revisa los datos ingresados.',
            '22P02': 'Uno de los datos enviados tiene un formato inválido. Revisa la información e inténtalo de nuevo.',
            '22007': 'La fecha estimada no tiene un formato válido.',
        };
        return res.status(400).json({ success: false, message: constraintMessages[err.code] || 'No se pudo guardar la solicitud porque uno de los datos no es válido.' });
    }

    const isDatabaseUnavailable = Boolean(
        err.code?.startsWith('08') ||
        ['ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT', '28P01', '3D000', '42P01'].includes(err.code)
    );
    const statusCode = err.statusCode || (isDatabaseUnavailable ? 503 : 500);
    res.status(statusCode).json({
        success: false,
        message: err.statusCode
            ? err.message
            : (isDatabaseUnavailable
                ? 'El servicio de base de datos no está disponible. Intenta nuevamente más tarde.'
                : 'Ocurrió un error interno al procesar la solicitud.'),
        timestamp: new Date().toISOString(),
    });
};

/**
 * Middleware para rutas no encontradas (404)
 */
export const notFoundHandler = (req, res, next) => {
    res.status(404).json({
        success: false,
        message: `La ruta solicitada no fue encontrada: [${req.method}] ${req.originalUrl}`,
    });
};

