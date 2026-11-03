/**
 * Middleware centralizado de manejo de errores
 */
export const errorHandler = (err, req, res, next) => {
    console.error(`💥 Error en [${req.method}] ${req.url}:`, err);

    const statusCode = err.statusCode || 500;
    const isDev = process.env.NODE_ENV !== 'production';

    res.status(statusCode).json({
        success: false,
        message: err.message || 'Error interno del servidor',
        ...(isDev && { stack: err.stack }),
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

