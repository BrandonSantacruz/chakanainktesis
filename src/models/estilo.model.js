import { query } from '../config/db.js';

export const EstiloModel = {
    async findAll() {
        try {
            const sql = `
                SELECT id, nombre_estilo, descripcion, imagen_ejemplo_url, activo, fecha_creacion
                FROM estilos
                WHERE activo = true
                ORDER BY nombre_estilo ASC;
            `;
            const res = await query(sql);
            return res.rows;
        } catch (error) {
            console.warn('⚠️ [EstiloModel] Base de datos offline, retornando catálogo de estilos en memoria:', error.message);
            return [
                { id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', nombre_estilo: 'Neotradicional', descripcion: 'Líneas sólidas, paleta rica y motivos andinos.', imagen_ejemplo_url: '/img/antebrazoexterno1.jpeg', activo: true },
                { id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', nombre_estilo: 'Blackwork', descripcion: 'Negros densos, geometría sagrada y alto impacto.', imagen_ejemplo_url: '/img/antebrazointerno1.jpeg', activo: true },
                { id: 'cccccccc-cccc-cccc-cccc-cccccccccccc', nombre_estilo: 'Realismo', descripcion: 'Retratos, sombras suaves y degradados fotográficos.', imagen_ejemplo_url: '/img/hombro-omoplato1.jpeg', activo: true },
                { id: 'dddddddd-dddd-dddd-dddd-dddddddddddd', nombre_estilo: 'Fine Line', descripcion: 'Trazos ultrafinos, microdetalles y estética sutil.', imagen_ejemplo_url: '/img/muslo-pierna1.jpeg', activo: true },
            ];
        }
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

