import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getRecommendations } from '../controllers/aiController.js';

const router = express.Router();

router.use(requireAuth);
router.get('/recommendations', getRecommendations);

export default router;
