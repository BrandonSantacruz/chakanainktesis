import { InventoryModel } from '../models/inventory.model.js';

const MAX_STOCK = 999999999.999;
const nonNegativeNumber = (value) => Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) <= MAX_STOCK;

export const InventoryController = {
    async getAll(req, res, next) {
        try {
            const items = await InventoryModel.findAll();
            return res.status(200).json({ success: true, count: items.length, data: items });
        } catch (error) {
            next(error);
        }
    },

    async create(req, res, next) {
        try {
            const { name, category, unit, current_stock = 0, min_stock = 0 } = req.body;
            if (![name, category, unit].every((value) => typeof value === 'string' && value.trim())) {
                return res.status(400).json({ success: false, message: 'name, category y unit son obligatorios.' });
            }
            if (!nonNegativeNumber(current_stock) || !nonNegativeNumber(min_stock)) {
                return res.status(400).json({ success: false, message: 'current_stock y min_stock deben ser números mayores o iguales a cero.' });
            }

            const item = await InventoryModel.createItem({
                name: name.trim(), category: category.trim(), unit: unit.trim(),
                current_stock: Number(current_stock), min_stock: Number(min_stock),
            });
            return res.status(201).json({ success: true, message: 'Artículo de inventario creado.', data: item });
        } catch (error) {
            next(error);
        }
    },

    async createMovement(req, res, next) {
        try {
            if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(req.params.id)) {
                return res.status(400).json({ success: false, message: 'El identificador del artículo no tiene un formato válido.' });
            }
            const { movement_type, quantity, reason } = req.body;
            if (!['ENTRADA', 'SALIDA'].includes(movement_type)) {
                return res.status(400).json({ success: false, message: 'movement_type debe ser ENTRADA o SALIDA.' });
            }
            if (!Number.isFinite(Number(quantity)) || Number(quantity) <= 0 || Number(quantity) > MAX_STOCK) {
                return res.status(400).json({ success: false, message: 'quantity debe ser un número mayor que cero.' });
            }

            const result = await InventoryModel.createMovement({
                itemId: req.params.id,
                movementType: movement_type,
                quantity: Number(quantity),
                reason,
                userId: req.user.id,
            });
            return res.status(201).json({ success: true, message: 'Movimiento de inventario registrado.', data: result });
        } catch (error) {
            next(error);
        }
    },
};
