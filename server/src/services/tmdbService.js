import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config({ path: '../.env' });

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL = process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3';

const tmdbClient = axios.create({
  baseURL: TMDB_BASE_URL,
  params: {
    api_key: TMDB_API_KEY,
  },
});

export const getTrending = async (type = 'all', window = 'day') => {
  const { data } = await tmdbClient.get(`/trending/${type}/${window}`);
  return data;
};

export const searchContent = async (query, page = 1) => {
  const { data } = await tmdbClient.get('/search/multi', {
    params: { query, page, include_adult: false },
  });
  return data;
};

export const getMovieDetails = async (id) => {
  const { data } = await tmdbClient.get(`/movie/${id}`, {
    params: {
      append_to_response: 'credits,similar,videos,watch/providers',
    },
  });
  return data;
};

export const getSeriesDetails = async (id) => {
  const { data } = await tmdbClient.get(`/tv/${id}`, {
    params: {
      append_to_response: 'credits,similar,videos,watch/providers',
    },
  });
  return data;
};

export const getDiscover = async (type, params = {}) => {
  const { data } = await tmdbClient.get(`/discover/${type}`, { params });
  return data;
};

export const getSeason = async (tvId, seasonNumber) => {
  const { data } = await tmdbClient.get(`/tv/${tvId}/season/${seasonNumber}`);
  return data;
};

export const getGenres = async (type) => {
  const { data } = await tmdbClient.get(`/genre/${type}/list`);
  return data;
};
