import { supabase as defaultSupabase } from '../config/supabase.js';

// In-memory mock DB for testing without Supabase
let mockEntries = [];
let mockEpisodes = [];

export const addOrUpdateEntry = async (req, res, next) => {
  try {
    const supabase = req.supabase || defaultSupabase;
    const userId = req.user.id;
    const { media_id, media_type, status, rating, progress, total_episodes } = req.body;

    if (!media_id || !media_type) {
      return res.status(400).json({ message: 'media_id and media_type are required' });
    }

    if (!supabase) {
      // MOCK IMPLEMENTATION
      let entry = mockEntries.find(e => e.user_id === userId && e.media_id === media_id);
      if (entry) {
        entry = { ...entry, status, rating, progress, total_episodes, updated_at: new Date().toISOString() };
        mockEntries = mockEntries.map(e => e.id === entry.id ? entry : e);
      } else {
        entry = {
          id: `mock-entry-${Date.now()}`,
          user_id: userId,
          media_id,
          media_type,
          status,
          rating,
          progress,
          total_episodes,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        mockEntries.push(entry);
      }
      return res.json({ data: entry });
    }

    // REAL SUPABASE IMPLEMENTATION
    const { data, error } = await supabase
      .from('watch_entries')
      .upsert({
        user_id: userId,
        media_id,
        media_type,
        status,
        rating,
        progress,
        total_episodes,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id,media_id' })
      .select()
      .single();

    if (error) throw error;
    res.json({ data });
  } catch (error) {
    next(error);
  }
};

export const getUserEntries = async (req, res, next) => {
  try {
    const supabase = req.supabase || defaultSupabase;
    const userId = req.user.id;
    
    if (!supabase) {
      return res.json({ data: mockEntries.filter(e => e.user_id === userId) });
    }

    const { data, error } = await supabase
      .from('watch_entries')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });

    if (error) throw error;
    res.json({ data });
  } catch (error) {
    next(error);
  }
};

export const deleteEntry = async (req, res, next) => {
  try {
    const supabase = req.supabase || defaultSupabase;
    const { id } = req.params;
    const userId = req.user.id;

    if (!supabase) {
      mockEntries = mockEntries.filter(e => !(e.id === id && e.user_id === userId));
      return res.json({ success: true });
    }

    const { error } = await supabase
      .from('watch_entries')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) throw error;
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

export const markEpisodeWatched = async (req, res, next) => {
  try {
    const supabase = req.supabase || defaultSupabase;
    const { watch_entry_id, season_number, episode_number, watched } = req.body;

    if (!supabase) {
      // MOCK
      const id = `mock-ep-${watch_entry_id}-${season_number}-${episode_number}`;
      let ep = mockEpisodes.find(e => e.id === id);
      if (ep) {
        ep.watched = watched;
        ep.watched_at = new Date().toISOString();
      } else {
        ep = { id, watch_entry_id, season_number, episode_number, watched, watched_at: new Date().toISOString() };
        mockEpisodes.push(ep);
      }
      return res.json({ data: ep });
    }

    const { data, error } = await supabase
      .from('episode_progress')
      .upsert({
        watch_entry_id,
        season_number,
        episode_number,
        watched,
        watched_at: new Date().toISOString()
      }, { onConflict: 'watch_entry_id,season_number,episode_number' })
      .select()
      .single();

    if (error) throw error;
    res.json({ data });
  } catch (error) {
    next(error);
  }
};

export const getContinueWatching = async (req, res, next) => {
  try {
    const supabase = req.supabase || defaultSupabase;
    const userId = req.user.id;

    if (!supabase) {
      return res.json({ data: mockEntries.filter(e => e.user_id === userId && e.status === 'watching') });
    }

    const { data, error } = await supabase
      .from('watch_entries')
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'watching')
      .order('updated_at', { ascending: false })
      .limit(10);

    if (error) throw error;
    res.json({ data });
  } catch (error) {
    next(error);
  }
};
