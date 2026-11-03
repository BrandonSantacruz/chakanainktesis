import test, { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateCosineSimilarity, parseVector } from '../src/services/aiService.js';
import { generateCode, isValidTrackingCode } from '../src/utils/codeGenerator.js';
import { AIController } from '../src/controllers/ai.controller.js';
import { SolicitudesController } from '../src/controllers/solicitudes.controller.js';
import { AuthController } from '../src/controllers/auth.controller.js';
import { authenticateToken, authorizeRoles } from '../src/middlewares/auth.middleware.js';

// Helper para simular objetos req, res, next de Express en memoria (sin sockets de red)
const createMockReqRes = ({ body = {}, params = {}, query = {}, headers = {}, user = null } = {}) => {
    const req = { body, params, query, headers, user, url: '/', method: 'POST' };
    let responseStatus = 200;
    let responseJson = null;

    const res = {
        status(code) {
            responseStatus = code;
            return this;
        },
        json(data) {
            responseJson = data;
            return this;
        },
        get statusCode() {
            return responseStatus;
        },
        get responseData() {
            return responseJson;
        }
    };

    let nextCalledWith = null;
    const next = (err) => {
        nextCalledWith = err;
    };

    return { req, res, next, getNext: () => nextCalledWith };
};

describe('🧪 SUITE DE PRUEBAS DE INTEGRACIÓN & CONTRATOS - CHAKANA INK', () => {

    // --------------------------------------------------------------------------
    // 1. MOTOR MATEMÁTICO VECTORIAL (pgvector & CLIP)
    // --------------------------------------------------------------------------
    describe('1. Motor Matemático de Similitud Coseno', () => {
        it('Debe retornar 1.0 para dos vectores idénticos', () => {
            const v1 = [0.5, 0.5, 0.5, 0.5];
            const v2 = [0.5, 0.5, 0.5, 0.5];
            const sim = calculateCosineSimilarity(v1, v2);
            assert.ok(Math.abs(sim - 1.0) < 0.0001, `Esperado ~1.0 pero se obtuvo ${sim}`);
        });

        it('Debe retornar 0.0 para dos vectores ortogonales', () => {
            const v1 = [1, 0, 0, 0];
            const v2 = [0, 1, 0, 0];
            const sim = calculateCosineSimilarity(v1, v2);
            assert.strictEqual(sim, 0.0);
        });

        it('Debe rechazar vectores con dimensiones diferentes', () => {
            const v1 = [1, 2, 3];
            const v2 = [1, 2];
            assert.throws(() => calculateCosineSimilarity(v1, v2), /Dimensiones incompatibles/);
        });

        it('Debe parsear correctamente vectores en string de PostgreSQL', () => {
            const rawVector = '[0.1234, -0.5678, 0.9999]';
            const parsed = parseVector(rawVector);
            assert.strictEqual(parsed.length, 3);
            assert.strictEqual(parsed[0], 0.1234);
            assert.strictEqual(parsed[1], -0.5678);
        });
    });

    // --------------------------------------------------------------------------
    // 2. GENERADOR DE CÓDIGO ÚNICO (CHK-XXXX)
    // --------------------------------------------------------------------------
    describe('2. Generador y Validador de Códigos de Seguimiento', () => {
        it('Debe generar códigos con formato CHK-[A-Z0-9]{4}', () => {
            const code = generateCode('CHK', 4);
            assert.match(code, /^CHK-[2-9A-Z]{4}$/);
        });

        it('Debe validar positivamente códigos CHK-XXXX válidos', () => {
            assert.strictEqual(isValidTrackingCode('CHK-8592'), true);
            assert.strictEqual(isValidTrackingCode('CHK-A7B2'), true);
        });

        it('Debe rechazar códigos con formatos incorrectos', () => {
            assert.strictEqual(isValidTrackingCode('1234'), false);
            assert.strictEqual(isValidTrackingCode('INVALID-CODE'), false);
            assert.strictEqual(isValidTrackingCode(''), false);
        });
    });

    // --------------------------------------------------------------------------
    // 3. SEGURIDAD Y CONTROL DE ACCESO (RBAC)
    // --------------------------------------------------------------------------
    describe('3. Middleware de Autenticación y Roles', () => {
        it('authenticateToken - Debe rechazar peticiones sin Header Authorization (401)', async () => {
            const { req, res, next } = createMockReqRes();
            await authenticateToken(req, res, next);
            assert.strictEqual(res.statusCode, 401);
            assert.strictEqual(res.responseData.success, false);
            assert.match(res.responseData.message, /Token de autenticación no proporcionado/);
        });

        it('authorizeRoles - Debe denegar acceso si el usuario no tiene el rol requerido (403)', () => {
            const { req, res, next } = createMockReqRes({
                user: { id: 'u1', nombre: 'Tatuador', rol: 'TATUADOR' }
            });
            const adminOnlyMiddleware = authorizeRoles('ADMIN');
            adminOnlyMiddleware(req, res, next);
            assert.strictEqual(res.statusCode, 403);
            assert.strictEqual(res.responseData.success, false);
            assert.match(res.responseData.message, /Acceso denegado/);
        });

        it('authorizeRoles - Debe permitir el paso si el usuario posee el rol adecuado', () => {
            const { req, res, next } = createMockReqRes({
                user: { id: 'u1', nombre: 'Admin', rol: 'ADMIN' }
            });
            let nextCalled = false;
            const adminOnlyMiddleware = authorizeRoles('ADMIN');
            adminOnlyMiddleware(req, res, () => { nextCalled = true; });
            assert.strictEqual(nextCalled, true);
        });
    });

    // --------------------------------------------------------------------------
    // 4. CONTROLADORES Y VALIDACIÓN DE ENTRADAS
    // --------------------------------------------------------------------------
    describe('4. Validación de Contratos y Controladores', () => {
        it('AIController.recommend - Debe rechazar peticiones sin imagen ni descripción (400)', async () => {
            const { req, res, next } = createMockReqRes({ body: {} });
            await AIController.recommend(req, res, next);
            assert.strictEqual(res.statusCode, 400);
            assert.strictEqual(res.responseData.success, false);
            assert.match(res.responseData.message, /Debe enviar al menos una descripción/);
        });

        it('SolicitudesController.trackByCode - Debe rechazar códigos con formato inválido (400)', async () => {
            const { req, res, next, getNext } = createMockReqRes({
                params: { codigo: 'INVALIDO' }
            });
            await SolicitudesController.trackByCode(req, res, next);
            const err = getNext();
            assert.ok(err, 'Se esperaba que llamara a next(err)');
            assert.strictEqual(err.statusCode, 400);
            assert.match(err.message, /Formato de código de seguimiento inválido/);
        });

        it('AuthController.login - Debe rechazar credenciales vacías (400)', async () => {
            const { req, res, next, getNext } = createMockReqRes({
                body: { email: '', password: '' }
            });
            await AuthController.login(req, res, next);
            const err = getNext();
            assert.ok(err);
            assert.strictEqual(err.statusCode, 400);
            assert.match(err.message, /Email y contraseña son obligatorios/);
        });
    });

    // --------------------------------------------------------------------------
    // 5. ARQUITECTURA EN CAPAS Y FILTRADO ESTRICTO POR ZONA ANATÓMICA
    // --------------------------------------------------------------------------
    describe('5. Arquitectura en Capas y Filtrado Estricto por Zona', () => {
        it('portfolioRepository.getPortfolioByZone - Debe filtrar estrictamente por zona anatómica sin mezclar', async () => {
            const { portfolioRepository } = await import('../src/repository/portfolioRepository.js');
            const pieces = await portfolioRepository.getPortfolioByZone('Pecho / Clavícula');
            assert.ok(pieces.length > 0, 'Debe retornar piezas para Pecho / Clavícula');
            for (const p of pieces) {
                const z = (p.zona_cuerpo || p.descripcion || '').toLowerCase();
                assert.ok(z.includes('pecho') || z.includes('clavícula') || z.includes('clavicula'),
                    `No debe incluir piezas ajenas a la zona: ${p.zona_cuerpo}`);
                assert.strictEqual(z.includes('muslo'), false, 'Jamás debe incluir muslo en pecho');
                assert.strictEqual(z.includes('pantorrilla'), false, 'Jamás debe incluir pantorrilla en pecho');
            }
        });

        it('aiService.recommendStylesAndArtists - Debe retornar obras del tatuador respetando la zona', async () => {
            const { recommendStylesAndArtists } = await import('../src/services/aiService.js');
            const res = await recommendStylesAndArtists({
                text: 'Deseo un diseño místico ceremonial con tinta negra sólida',
                zona_cuerpo: 'Pecho / Clavícula',
                topNStyles: 3
            });

            assert.ok(res.tatuador_recomendado, 'Debe recomendar un tatuador');
            assert.ok(res.top_3_estilos.length > 0, 'Debe retornar top estilos');
            assert.ok(res.resena_justificada, 'Debe generar reseña justificada');
            assert.match(res.resena_justificada, /pecho \/ clavícula/i, 'La reseña debe citar la zona anatómica');
            
            for (const obra of res.obras_similares_tatuador) {
                const oz = (obra.zona_cuerpo || '').toLowerCase();
                assert.ok(oz.includes('pecho') || oz.includes('clavícula') || oz.includes('clavicula'),
                    `Obra similar ${obra.titulo} no pertenece a Pecho / Clavícula`);
            }
        });

        it('portfolioRepository.getPortfolioByZone - Debe retornar [] si no hay piezas en esa zona anatómica', async () => {
            const { portfolioRepository } = await import('../src/repository/portfolioRepository.js');
            const pieces = await portfolioRepository.getPortfolioByZone('Cuello / Nuca Inexistente');
            assert.deepStrictEqual(pieces, [], 'Debe ser estrictamente un array vacío sin obras de otras zonas');
        });

        it('aiService.recommendStylesAndArtists - Debe lanzar error controlado si el array de zona está vacío', async () => {
            const { recommendStylesAndArtists } = await import('../src/services/aiService.js');
            await assert.rejects(
                async () => {
                    await recommendStylesAndArtists({
                        text: 'Idea de tatuaje',
                        zona_cuerpo: 'Zona Inexistente Sin Obras'
                    });
                },
                {
                    message: 'No tenemos obras registradas en esa zona aún.'
                }
            );
        });

        it('AIController.getRecommendation - Debe rechazar de inmediato peticiones vacías (400)', async () => {
            const { req, res, next } = createMockReqRes({ body: {} });
            await AIController.getRecommendation(req, res, next);
            assert.strictEqual(res.statusCode, 400);
            assert.strictEqual(res.responseData.success, false);
            assert.match(res.responseData.message, /Por favor especifica los detalles de tu diseño/);
        });

        it('Estructura en /backend - Capas exportan interfaces sincronizadas', async () => {
            const backendRepo = await import('../backend/repository/portfolioRepository.js');
            const backendService = await import('../backend/services/aiService.js');
            const backendController = await import('../backend/controllers/aiController.js');
            const backendRoutes = await import('../backend/routes/aiRoutes.js');

            assert.ok(backendRepo.portfolioRepository, 'portfolioRepository debe existir en /backend');
            assert.ok(backendService.recommendStylesAndArtists, 'recommendStylesAndArtists debe existir en /backend');
            assert.ok(backendController.AIController, 'AIController debe existir en /backend');
            assert.ok(backendRoutes.default, 'Router debe exportarse en backend/routes/aiRoutes.js');
        });
    });
});

