import { query } from '../config/db.js';

export const EstiloModel = {
    async findAll() {
        const sql = `
                SELECT id, nombre_estilo, descripcion, imagen_ejemplo_url, activo, fecha_creacion
                FROM estilos
                WHERE activo = true
                ORDER BY nombre_estilo ASC;
        `;
        const res = await query(sql);
        return res.rows;
    },

    async findById(id) {
        const sql = `SELECT * FROM estilos WHERE id = $1;`;
        const res = await query(sql, [id]);
        return res.rows[0] || null;
    },

    async create({ nombre_estilo, descripcion, imagen_ejemplo_url }) {
        const sql = `
            INSERT INTO estilos (nombre_estilo, descripcion, imagen_ejemplo_url)
            VALUES ($1, $2, $3)
            RETURNING *;
        `;
        const res = await query(sql, [nombre_estilo, descripcion, imagen_ejemplo_url]);
        return res.rows[0];
    },
};

