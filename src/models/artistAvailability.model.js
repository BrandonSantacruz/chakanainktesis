import { pool } from '../config/db.js';

export const ArtistAvailabilityModel = {
    async artistExists(artistId) {
        const result = await pool.query(
            "SELECT 1 FROM usuarios WHERE id = $1 AND rol = 'TATUADOR' AND activo = true",
            [artistId]
        );
        return result.rowCount > 0;
    },

    async findForArtist(artistId) {
        const result = await pool.query(`
            SELECT a.id, a.artist_id, a.day_of_week, a.start_time, a.end_time, a.is_available
            FROM artist_availability a
            JOIN usuarios u ON u.id = a.artist_id AND u.rol = 'TATUADOR'
            WHERE a.artist_id = $1
            ORDER BY a.day_of_week;
        `, [artistId]);
        return result.rows;
    },

    async replaceForArtist(artistId, availability) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const artist = await client.query(
                "SELECT id FROM usuarios WHERE id = $1 AND rol = 'TATUADOR' AND activo = true",
                [artistId]
            );
            if (!artist.rowCount) {
                const error = new Error('No se encontró un tatuador activo con ese identificador.');
                error.statusCode = 404;
                throw error;
            }

            await client.query('DELETE FROM artist_availability WHERE artist_id = $1', [artistId]);
            const saved = [];
            for (const day of availability) {
                const result = await client.query(`
                    INSERT INTO artist_availability (artist_id, day_of_week, start_time, end_time, is_available)
                    VALUES ($1, $2, $3, $4, $5)
                    RETURNING id, artist_id, day_of_week, start_time, end_time, is_available;
                `, [artistId, day.day_of_week, day.start_time, day.end_time, day.is_available]);
                saved.push(result.rows[0]);
            }
            await client.query('COMMIT');
            return saved;
        } catch (error) {
            await client.query('ROLLBACK').catch(() => {});
            throw error;
        } finally {
            client.release();
        }
    },
};
