import api from './api';

const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

export const getImageUrl = (path, size = 'w500') => {
  if (!path) return null;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
};

export const getBackdropUrl = (path, size = 'original') => {
  if (!path) return null;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
};

export const contentService = {
  // Trending
  getTrending: (type = 'all', window = 'day') =>
    api.get(`/content/trending/${type}/${window}`),

  // Search
  search: (query, page = 1) =>
    api.get('/content/search', { params: { query, page } }),

  // Movie details
  getMovie: (id) =>
    api.get(`/content/movie/${id}`),

  // TV details
  getTV: (id) =>
    api.get(`/content/tv/${id}`),

  // Season details
  getSeason: (tvId, seasonNumber) =>
    api.get(`/content/tv/${tvId}/season/${seasonNumber}`),

  // Discover
  discover: (type, params = {}) =>
    api.get(`/content/discover/${type}`, { params }),

  // Genres
  getGenres: (type) =>
    api.get(`/content/genres/${type}`),
};

export const animeService = {
  search: (query, page = 1) =>
    api.get('/anime/search', { params: { query, page } }),

  getDetails: (id) =>
    api.get(`/anime/${id}`),

  getTrending: (page = 1) =>
    api.get('/anime/trending', { params: { page } }),
};

export const trackingService = {
  addEntry: (data) =>
    api.post('/tracking/entry', data),

  getEntries: (params = {}) =>
    api.get('/tracking/entries', { params }),

  deleteEntry: (id) =>
    api.delete(`/tracking/entry/${id}`),

  markEpisode: (data) =>
    api.post('/tracking/episode', data),

  getEpisodeProgress: (seriesId) =>
    api.get(`/tracking/episodes/${seriesId}`),

  getContinueWatching: () =>
    api.get('/tracking/continue-watching'),
};

export const watchlistService = {
  getAll: (params = {}) =>
    api.get('/watchlist', { params }),

  add: (data) =>
    api.post('/watchlist', data),

  updateStatus: (id, data) =>
    api.patch(`/watchlist/${id}`, data),

  remove: (id) =>
    api.delete(`/watchlist/${id}`),
};

export const analyticsService = {
  getOverview: () =>
    api.get('/analytics/overview'),

  getGenres: () =>
    api.get('/analytics/genres'),

  getActivity: (period = 'monthly') =>
    api.get('/analytics/activity', { params: { period } }),

  getStreaks: () =>
    api.get('/analytics/streaks'),
};

export const userService = {
  getProfile: () =>
    api.get('/user/profile'),

  updateProfile: (data) =>
    api.patch('/user/profile', data),

  updatePreferences: (data) =>
    api.patch('/user/preferences', data),
};
