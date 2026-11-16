import { Router } from 'express';
import { AIController } from '../controllers/aiController.js';

const router = Router();

// Endpoint público para que los clientes reciban recomendaciones instantáneas al cotizar
router.post('/recommend', AIController.getRecommendation);
router.post('/recomendar', AIController.getRecommendation);

// Endpoint utilitario para extraer embeddings directamente
router.post('/embedding', AIController.extractEmbedding);

export default router;
