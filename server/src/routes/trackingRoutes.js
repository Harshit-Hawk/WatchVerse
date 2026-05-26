import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  addOrUpdateEntry,
  getUserEntries,
  deleteEntry,
  markEpisodeWatched,
  getContinueWatching,
} from '../controllers/trackingController.js';

const router = express.Router();

// Apply auth middleware to all tracking routes
router.use(requireAuth);

router.post('/entry', addOrUpdateEntry);
router.get('/entries', getUserEntries);
router.delete('/entry/:id', deleteEntry);
router.post('/episode', markEpisodeWatched);
router.get('/continue-watching', getContinueWatching);

export default router;
