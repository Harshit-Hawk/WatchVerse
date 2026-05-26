import * as tmdbService from '../services/tmdbService.js';

export const getTrending = async (req, res, next) => {
  try {
    const { type, window } = req.params;
    const data = await tmdbService.getTrending(type, window);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const searchContent = async (req, res, next) => {
  try {
    const { query, page } = req.query;
    if (!query) {
      return res.status(400).json({ message: 'Search query is required' });
    }
    const data = await tmdbService.searchContent(query, page);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getMovieDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    const data = await tmdbService.getMovieDetails(id);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getSeriesDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    const data = await tmdbService.getSeriesDetails(id);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getDiscover = async (req, res, next) => {
  try {
    const { type } = req.params;
    const params = req.query;
    const data = await tmdbService.getDiscover(type, params);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getSeason = async (req, res, next) => {
  try {
    const { tvId, seasonNumber } = req.params;
    const data = await tmdbService.getSeason(tvId, seasonNumber);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

export const getGenres = async (req, res, next) => {
  try {
    const { type } = req.params;
    const data = await tmdbService.getGenres(type);
    res.json(data);
  } catch (error) {
    next(error);
  }
};
