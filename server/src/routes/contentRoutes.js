import express from 'express';
import { getTrending, searchContent, getMovieDetails, getSeriesDetails, getDiscover, getSeason, getGenres } from '../controllers/contentController.js';

const router = express.Router();

// Get trending content
router.get('/trending/:type/:window', getTrending);

// Search
router.get('/search', searchContent);

// Movie details
router.get('/movie/:id', getMovieDetails);

// TV details
router.get('/tv/:id', getSeriesDetails);
router.get('/tv/:tvId/season/:seasonNumber', getSeason);

// Discover
router.get('/discover/:type', getDiscover);

// Genres
router.get('/genres/:type', getGenres);

export default router;
