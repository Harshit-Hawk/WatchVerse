import * as anilistService from '../services/anilistService.js';

export const getTrendingAnime = async (req, res, next) => {
  try {
    const { page, perPage } = req.query;
    const data = await anilistService.getTrendingAnime(page, perPage);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getAnimeDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    const data = await anilistService.getAnimeDetails(id);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const searchAnime = async (req, res, next) => {
  try {
    const { query, page, perPage } = req.query;
    if (!query) {
      return res.status(400).json({ message: 'Search query is required' });
    }
    const data = await anilistService.searchAnime(query, page, perPage);
    res.json(data);
  } catch (error) {
    next(error);
  }
};
