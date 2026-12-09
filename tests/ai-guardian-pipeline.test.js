import test, { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateWithGeminiGuardian, recommendStylesAndArtists } from '../backend/services/aiService.js';
import { AIController } from '../backend/controllers/aiController.js';

const createMockReqRes = ({ body = {}, params = {}, query = {}, headers = {}, user = null } = {}) => {
    const req = { body, params, query, headers, user, url: '/recommend', method: 'POST' };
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

describe('🛡️ AI PIPELINE: GUARDIAN, MULTIMODAL & ADVISORY (GEMINI + CLIP)', () => {

    describe('1. Gemini Fase 1: Guardian & Validator', () => {
        it('Debe detectar contradicción anatómica (Pecho vs mano)', async () => {
            const check = await validateWithGeminiGuardian({
                zona_cuerpo: 'Pecho / Clavícula',
                descripcion: 'quiero un tatuaje en la mano con tinta negra'
            });

            assert.strictEqual(check.hasContradiction, true);
            assert.match(check.errorMessage, /mano/i);
        });

        it('Debe rechazar solicitudes no relacionadas con tatuajes (recetas de cocina)', async () => {
            const check = await validateWithGeminiGuardian({
                zona_cuerpo: 'Pecho / Clavícula',
                descripcion: 'receta de pastel de chocolate al horno con crema'
            });

            assert.strictEqual(check.isValid, false);
            assert.match(check.errorMessage, /tatuaje/i);
        });

        it('Debe permitir matching solo por zona cuando la descripción está vacía (0 tokens consumidos)', async () => {
            const check = await validateWithGeminiGuardian({
                zona_cuerpo: 'Antebrazo interno',
                descripcion: ''
            });

            assert.strictEqual(check.isValid, true);
            assert.strictEqual(check.hasContradiction, false);
            assert.strictEqual(check.errorMessage, '');
        });

        it('Debe validar positivamente una descripción coherente con la zona', async () => {
            const check = await validateWithGeminiGuardian({
                zona_cuerpo: 'Pecho / Clavícula',
                descripcion: 'diseño místico ceremonial con geometría sagrada en el pecho'
            });

            assert.strictEqual(check.isValid, true);
            assert.strictEqual(check.hasContradiction, false);
        });
    });

    describe('2. Pipeline Multimodal y Asesor Estético', () => {
        it('Debe retornar payload { success: true, match: [...], justificacion: "..." } con matching solo por zona', async () => {
            const result = await recommendStylesAndArtists({
                zona_cuerpo: 'Pecho / Clavícula',
                descripcion: '',
                tamano_cm: '15x10 cm'
            });

            assert.strictEqual(result.success, true);
            assert.ok(Array.isArray(result.match));
            assert.strictEqual(result.match.length, 1, 'Debe retornar el Top 1 match');
            assert.ok(result.justificacion, 'Debe incluir justificación técnica');
            assert.match(result.justificacion, /pecho \/ clavícula/i);
            assert.match(result.justificacion, /15x10/);
        });

        it('Debe procesar imagen Base64 y retornar el Top 1 visual match', async () => {
            // 1x1 pixel PNG en base64
            const dummyBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

            const result = await recommendStylesAndArtists({
                zona_cuerpo: 'Antebrazo interno',
                imageBase64: dummyBase64,
                tamano_cm: '12x8 cm'
            });

            assert.strictEqual(result.success, true);
            assert.strictEqual(result.match.length, 1);
            assert.ok(result.match[0].similitud_score > 0);
            assert.ok(result.justificacion);
        });
    });

    describe('3. Controlador HTTP AIController', () => {
        it('AIController.getRecommendation - Retorna 400 inmediato ante contradicción anatómica', async () => {
            const { req, res, next } = createMockReqRes({
                body: {
                    zona_cuerpo: 'Pecho / Clavícula',
                    descripcion: 'quiero un diseño tribal en la mano'
                }
            });

            await AIController.getRecommendation(req, res, next);
            assert.strictEqual(res.statusCode, 400);
            assert.strictEqual(res.responseData.success, false);
            assert.match(res.responseData.message, /mano/i);
        });

        it('AIController.getRecommendation - Retorna 400 inmediato ante texto no relacionado', async () => {
            const { req, res, next } = createMockReqRes({
                body: {
                    zona_cuerpo: 'Muslo / Pierna',
                    descripcion: 'zapatillas nike deportivas para correr maraton'
                }
            });

            await AIController.getRecommendation(req, res, next);
            assert.strictEqual(res.statusCode, 400);
            assert.strictEqual(res.responseData.success, false);
            assert.match(res.responseData.message, /tatuaje/i);
        });

        it('AIController.getRecommendation - Retorna 200 con { success: true, match, justificacion } para petición válida', async () => {
            const { req, res, next } = createMockReqRes({
                body: {
                    zona_cuerpo: 'Pecho / Clavícula',
                    descripcion: 'tatuaje ceremonial en tinta negra',
                    tamano_cm: '20x15 cm'
                }
            });

            await AIController.getRecommendation(req, res, next);
            assert.strictEqual(res.statusCode, 200);
            assert.strictEqual(res.responseData.success, true);
            assert.ok(Array.isArray(res.responseData.match));
            assert.ok(res.responseData.justificacion);
        });
    });
});

