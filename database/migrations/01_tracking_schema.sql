-- Create Enum for Status
CREATE TYPE watch_status AS ENUM ('watching', 'completed', 'plan_to_watch', 'dropped', 'paused');

-- Watch Entries Table
CREATE TABLE watch_entries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  media_id VARCHAR(50) NOT NULL, -- Format: "tmdb-123" or "anilist-456"
  media_type VARCHAR(20) NOT NULL, -- "movie", "tv", "anime"
  status watch_status DEFAULT 'plan_to_watch',
  progress INT DEFAULT 0, -- Current episode or runtime minutes
  total_episodes INT, -- Cached from API to calculate % complete
  rating SMALLINT CHECK (rating >= 1 AND rating <= 10),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, media_id)
);

-- Episode Progress Table (For TV/Anime)
CREATE TABLE episode_progress (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  watch_entry_id UUID REFERENCES watch_entries(id) ON DELETE CASCADE,
  season_number INT,
  episode_number INT NOT NULL,
  watched BOOLEAN DEFAULT false,
  watched_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(watch_entry_id, season_number, episode_number)
);

-- Enable RLS
ALTER TABLE watch_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE episode_progress ENABLE ROW LEVEL SECURITY;

-- Create Policies
CREATE POLICY "Users can manage their own entries" ON watch_entries
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own episodes" ON episode_progress
  FOR ALL USING (
    watch_entry_id IN (SELECT id FROM watch_entries WHERE user_id = auth.uid())
  );
