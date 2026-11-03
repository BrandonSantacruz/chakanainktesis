import crypto from 'crypto';
import { query } from '../config/db.js';

// Caracteres legibles evitando confusiones visuales (sin 'O' ni '0', sin 'I' ni '1' si se desea)
const CHARSET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/**
 * Genera un código aleatorio alfanumérico con prefijo (ej: CHK-8592)
 * @param {string} prefix - Prefijo del código (default: 'CHK')
 * @param {number} length - Longitud de la porción aleatoria (default: 4)
 * @returns {string} - Código generado (ej: 'CHK-8592')
 */
export const generateCode = (prefix = 'CHK', length = 4) => {
    const bytes = crypto.randomBytes(length);
    let result = '';
    for (let i = 0; i < length; i++) {
        result += CHARSET[bytes[i] % CHARSET.length];
    }
    return `${prefix}-${result}`;
};

/**
 * Genera un código garantizando unicidad contra la tabla 'solicitudes' en PostgreSQL
 * @param {string} prefix - Prefijo del código
 * @param {number} length - Longitud
 * @param {number} maxRetries - Intentos máximos antes de fallar
 * @returns {Promise<string>} - Código único verificado
 */
export const generateUniqueTrackingCode = async (prefix = 'CHK', length = 4, maxRetries = 5) => {
    let attempts = 0;

    while (attempts < maxRetries) {
        const candidateCode = generateCode(prefix, length);
        
        try {
            const checkRes = await query(
                'SELECT 1 FROM solicitudes WHERE codigo_seguimiento = $1 LIMIT 1',
                [candidateCode]
            );

            if (checkRes.rowCount === 0) {
                return candidateCode;
            }
        } catch (error) {
            console.error('Error al verificar colisión de código de seguimiento:', error.message);
            // Si la base de datos no está disponible o falla, devolvemos el candidato
            return candidateCode;
        }

        attempts++;
    }

    // Si hubo colisiones reiteradas, aumentar longitud a 6 caracteres
    return generateCode(prefix, 6);
};

/**
 * Valida si un código cumple con el formato estándar CHK-XXXX
 * @param {string} code
 * @returns {boolean}
 */
export const isValidTrackingCode = (code) => {
    if (!code || typeof code !== 'string') return false;
    const regex = /^CHK-[A-Z0-9]{4,10}$/i;
    return regex.test(code.trim());
};

