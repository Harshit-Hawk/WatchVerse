import { supabase as defaultSupabase } from '../config/supabase.js';

export const getStats = async (req, res, next) => {
  try {
    const supabase = req.supabase || defaultSupabase;
    const userId = req.user.id;


    if (!supabase) {
      // Mock stats
      return res.json({
        data: {
          totalWatchTime: 12450, // minutes
          totalCompleted: 42,
          genreDistribution: [
            { name: 'Action', value: 35 },
            { name: 'Sci-Fi', value: 25 },
            { name: 'Drama', value: 20 },
            { name: 'Comedy', value: 10 },
            { name: 'Anime', value: 10 }
          ],
          activityData: [
            { name: 'Mon', minutes: 120 },
            { name: 'Tue', minutes: 45 },
            { name: 'Wed', minutes: 0 },
            { name: 'Thu', minutes: 200 },
            { name: 'Fri', minutes: 180 },
            { name: 'Sat', minutes: 300 },
            { name: 'Sun', minutes: 240 }
          ]
        }
      });
    }

    const { data: entries, error } = await supabase
      .from('watch_entries')
      .select('*')
      .eq('user_id', userId);

    if (error) throw error;

    // Calculate real stats (simplified for now without querying TMDB for runtime of every item)
    const totalCompleted = entries.filter(e => e.status === 'completed').length;
    // Assuming each episode is ~24 mins for anime/tv, and movies are ~120 mins
    const totalWatchTime = entries.reduce((acc, curr) => {
      if (curr.media_type === 'movie') return acc + (curr.status === 'completed' ? 120 : 0);
      return acc + ((curr.progress || 0) * 24);
    }, 0);

    // Mocking genre distribution & activity since we don't store genres in DB directly
    res.json({
      data: {
        totalWatchTime,
        totalCompleted,
        genreDistribution: [
            { name: 'Action', value: 35 },
            { name: 'Sci-Fi', value: 25 },
            { name: 'Drama', value: 20 },
            { name: 'Comedy', value: 10 },
            { name: 'Anime', value: 10 }
        ],
        activityData: [
            { name: 'Mon', minutes: 120 },
            { name: 'Tue', minutes: 45 },
            { name: 'Wed', minutes: 0 },
            { name: 'Thu', minutes: 200 },
            { name: 'Fri', minutes: 180 },
            { name: 'Sat', minutes: 300 },
            { name: 'Sun', minutes: 240 }
        ]
      }
    });

  } catch (error) {
    next(error);
  }
};
