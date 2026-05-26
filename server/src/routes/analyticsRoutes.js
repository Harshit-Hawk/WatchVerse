import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getStats } from '../controllers/analyticsController.js';

const router = express.Router();

router.use(requireAuth);
router.get('/stats', getStats);

export default router;
