import { query } from '../config/db.js';

export const AdminController = {
    /**
     * GET /api/v1/admin/kpis
     * Métricas principales para el Dashboard de Administración
     */
    async getKPIs(req, res, next) {
        try {
            // Total solicitudes
            const solRes = await query('SELECT COUNT(*) as total, estado FROM solicitudes GROUP BY estado;');
            
            // Cotizaciones y suma económica
            const cotRes = await query(`
                SELECT 
                    COUNT(*) as total_cotizaciones, 
                    COALESCE(SUM(precio_estimado), 0) as monto_total_estimado,
                    COALESCE(AVG(precio_estimado), 0) as ticket_promedio
                FROM cotizaciones;
            `);

            // Citas del mes actual
            const citRes = await query(`
                SELECT 
                    COUNT(*) as total_citas_mes,
                    COUNT(*) FILTER (WHERE estado_cita = 'PROGRAMADA') as citas_programadas,
                    COUNT(*) FILTER (WHERE estado_cita = 'COMPLETADA') as citas_completadas
                FROM citas
                WHERE date_trunc('month', fecha_hora) = date_trunc('month', CURRENT_TIMESTAMP);
            `);

            const inventoryRes = await query(`
                SELECT COUNT(*)::int AS inventory_alerts
                FROM inventory_items
                WHERE current_stock <= min_stock;
            `);

            // Distribución de solicitudes por estado
            const statusMap = { PENDIENTE: 0, COTIZADO: 0, APROBADA: 0, CITADO: 0, RECHAZADO: 0 };
            let totalSolicitudes = 0;
            solRes.rows.forEach(r => {
                statusMap[r.estado] = parseInt(r.total, 10);
                totalSolicitudes += parseInt(r.total, 10);
            });

            return res.status(200).json({
                success: true,
                data: {
                    total_solicitudes: totalSolicitudes,
                    solicitudes_por_estado: statusMap,
                    total_cotizaciones: parseInt(cotRes.rows[0].total_cotizaciones, 10),
                    monto_total_estimado: parseFloat(cotRes.rows[0].monto_total_estimado),
                    ticket_promedio: parseFloat(cotRes.rows[0].ticket_promedio),
                    citas_mes_actual: parseInt(citRes.rows[0].total_citas_mes, 10),
                    citas_programadas: parseInt(citRes.rows[0].citas_programadas, 10),
                    citas_completadas: parseInt(citRes.rows[0].citas_completadas, 10),
                    inventory_alerts: inventoryRes.rows[0].inventory_alerts,
                }
            });
        } catch (error) {
            next(error);
        }
    },

    /**
     * GET /api/v1/admin/usuarios
     * Listado completo de usuarios del sistema
     */
    async getUsuarios(req, res, next) {
        try {
            const sql = `
                SELECT id, nombre, email, rol, telefono, biografia, activo, fecha_creacion
                FROM usuarios
                ORDER BY fecha_creacion ASC;
            `;
            const result = await query(sql);
            return res.status(200).json({
                success: true,
                count: result.rows.length,
                data: result.rows,
            });
        } catch (error) {
            next(error);
        }
    },

    /**
     * PATCH /api/v1/admin/usuarios/:id/activo
     * Alternar estado de activación de usuario
     */
    async toggleUserStatus(req, res, next) {
        try {
            const { id } = req.params;
            const { activo } = req.body;

            const sql = `
                UPDATE usuarios
                SET activo = $1
                WHERE id = $2
                RETURNING id, nombre, email, rol, activo;
            `;
            const result = await query(sql, [activo, id]);

            if (result.rowCount === 0) {
                return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
            }

            return res.status(200).json({
                success: true,
                message: `Usuario ${activo ? 'activado' : 'desactivado'} exitosamente`,
                data: result.rows[0],
            });
        } catch (error) {
            next(error);
        }
    }
};

