import { pool, query } from '../config/db.js';
import { writeAuditLog } from '../services/audit.service.js';

export const InventoryModel = {
    async findAll() {
        const result = await query(`
            SELECT i.id, i.name, i.category, i.unit, i.current_stock, i.min_stock,
                   i.updated_at, (i.current_stock <= i.min_stock) AS low_stock,
                   COALESCE((
                       SELECT json_agg(recent ORDER BY recent.created_at DESC)
                       FROM (
                           SELECT m.id, m.movement_type, m.quantity, m.reason,
                                  m.user_id, m.created_at
                           FROM inventory_movements m
                           WHERE m.item_id = i.id
                           ORDER BY m.created_at DESC
                           LIMIT 10
                       ) recent
                   ), '[]'::json) AS recent_movements
            FROM inventory_items i
            ORDER BY i.name ASC;
        `);
        return result.rows;
    },

    async createItem({ name, category, unit, current_stock = 0, min_stock = 0 }) {
        const result = await query(`
            INSERT INTO inventory_items (name, category, unit, current_stock, min_stock)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *, (current_stock <= min_stock) AS low_stock;
        `, [name, category, unit, current_stock, min_stock]);
        return result.rows[0];
    },

    async createMovement({ itemId, movementType, quantity, reason, userId }) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const itemResult = await client.query(
                `SELECT id, (current_stock >= $2::numeric) AS sufficient_stock
                 FROM inventory_items WHERE id = $1 FOR UPDATE`,
                [itemId, quantity]
            );
            if (!itemResult.rowCount) {
                const error = new Error('El artículo de inventario no existe.');
                error.statusCode = 404;
                throw error;
            }

            if (movementType === 'SALIDA' && !itemResult.rows[0].sufficient_stock) {
                const error = new Error('La salida solicitada supera las existencias disponibles.');
                error.statusCode = 409;
                throw error;
            }

            const stockResult = await client.query(`
                UPDATE inventory_items
                SET current_stock = current_stock +
                    CASE WHEN $1 = 'ENTRADA' THEN $2::numeric ELSE -$2::numeric END,
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = $3
                RETURNING id, name, category, unit, current_stock, min_stock, updated_at,
                          (current_stock <= min_stock) AS low_stock;
            `, [movementType, quantity, itemId]);
            const movementResult = await client.query(`
                INSERT INTO inventory_movements (item_id, movement_type, quantity, reason, user_id)
                VALUES ($1, $2, $3, $4, $5)
                RETURNING id, item_id, movement_type, quantity, reason, user_id, created_at;
            `, [itemId, movementType, quantity, reason || null, userId]);

            await writeAuditLog(client, {
                userId, action: 'INVENTORY_MOVEMENT_CREATED', entityType: 'inventory_item', entityId: itemId,
                details: { movement_id: movementResult.rows[0].id, movement_type: movementType, quantity, reason: reason || null }
            });

            await client.query('COMMIT');
            return { item: stockResult.rows[0], movement: movementResult.rows[0] };
        } catch (error) {
            await client.query('ROLLBACK').catch(() => {});
            throw error;
        } finally {
            client.release();
        }
    },
};
