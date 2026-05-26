import express from 'express';
import { getTrendingAnime, getAnimeDetails, searchAnime } from '../controllers/animeController.js';

const router = express.Router();

router.get('/trending', getTrendingAnime);
router.get('/search', searchAnime);
router.get('/:id', getAnimeDetails);

export default router;
