import { supabase as defaultSupabase } from '../config/supabase.js';
import { generateRecommendations } from '../services/aiService.js';
import { getMovieDetails, getSeriesDetails } from '../services/tmdbService.js';
import axios from 'axios';

// To fully hydrate recommendations with posters from TMDB/AniList, we can do it on the backend or frontend.
// Let's do it on the backend for a cleaner API response.

async function hydrateTMDB(item) {
  try {
    const data = item.media_type === 'movie'
      ? await getMovieDetails(item.media_id)
      : await getSeriesDetails(item.media_id);
    return { ...item, ...data, id: item.media_id };
  } catch (error) {
    console.error('[Hydration Error]', error.message);
    return item;
  }
}

async function hydrateAniList(item) {
  try {
    const query = `
      query ($id: Int) {
        Media (id: $id, type: ANIME) {
          id title { romaji english } coverImage { large } averageScore description
        }
      }
    `;
    const response = await axios.post('https://graphql.anilist.co', { query, variables: { id: parseInt(item.media_id) } });
    const data = response.data.data.Media;
    return { 
      ...item, 
      id: data.id, 
      title: data.title.english || data.title.romaji, 
      poster_path: data.coverImage.large,
      vote_average: data.averageScore ? data.averageScore / 10 : 0,
      overview: data.description
    };
  } catch {
    return item;
  }
}

export const getRecommendations = async (req, res, next) => {
  try {
    const supabase = req.supabase || defaultSupabase;
    const userId = req.user.id;
    let history = [];

    if (supabase) {
      const { data } = await supabase
        .from('watch_entries')
        .select('*')
        .eq('user_id', userId)
        .order('rating', { ascending: false, nullsFirst: false })
        .limit(20);
      history = data || [];
    } else {
      // If mock, we might not have access to the array from trackingController easily without exporting it.
      // We will just pass an empty history to trigger default popular recommendations.
    }

    const aiRecs = await generateRecommendations(history);

    // Hydrate
    const hydratedRecs = await Promise.all(aiRecs.map(async rec => {
      if (rec.media_type === 'anime') {
        return hydrateAniList(rec);
      } else {
        return hydrateTMDB(rec);
      }
    }));

    res.json({ data: hydratedRecs });
  } catch (error) {
    if (error.message.includes('GEMINI_API_KEY')) {
      return res.status(503).json({ message: 'AI Recommendations unavailable. Please configure GEMINI_API_KEY.' });
    }
    next(error);
  }
};
