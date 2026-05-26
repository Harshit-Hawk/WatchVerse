import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { contentService } from '@/services/content';
import MediaCard from '@/components/media/MediaCard';
import './GenreDiscoveryPage.css';

const TYPE_TABS = [
  { key: 'movie', label: 'Movies' },
  { key: 'tv', label: 'Series' },
];

// Gradient colors for genre tiles
const GENRE_COLORS = [
  'linear-gradient(135deg, #7C4DFF, #448AFF)',
  'linear-gradient(135deg, #FF6D00, #FF9100)',
  'linear-gradient(135deg, #00BFA5, #00E5FF)',
  'linear-gradient(135deg, #D500F9, #EA80FC)',
  'linear-gradient(135deg, #FF1744, #FF8A80)',
  'linear-gradient(135deg, #00C853, #69F0AE)',
  'linear-gradient(135deg, #FFD600, #FFFF00)',
  'linear-gradient(135deg, #3D5AFE, #8C9EFF)',
  'linear-gradient(135deg, #FF6E40, #FFAB91)',
  'linear-gradient(135deg, #00B8D4, #84FFFF)',
  'linear-gradient(135deg, #C51162, #FF80AB)',
  'linear-gradient(135deg, #64DD17, #CCFF90)',
  'linear-gradient(135deg, #AA00FF, #EA80FC)',
  'linear-gradient(135deg, #304FFE, #82B1FF)',
  'linear-gradient(135deg, #DD2C00, #FF9E80)',
  'linear-gradient(135deg, #0091EA, #80D8FF)',
  'linear-gradient(135deg, #6200EA, #B388FF)',
  'linear-gradient(135deg, #F50057, #FF80AB)',
  'linear-gradient(135deg, #00BFA5, #A7FFEB)',
  'linear-gradient(135deg, #FF6D00, #FFD180)',
];

export default function GenreDiscoveryPage() {
  const [activeType, setActiveType] = useState('movie');
  const [genres, setGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState(null);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resultsLoading, setResultsLoading] = useState(false);

  // Fetch genres
  useEffect(() => {
    const fetchGenres = async () => {
      setLoading(true);
      try {
        const data = await contentService.getGenres(activeType);
        setGenres(data?.genres || []);
        setSelectedGenre(null);
        setResults([]);
      } catch (err) {
        console.error('Failed to fetch genres:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchGenres();
  }, [activeType]);

  // Fetch content when genre selected
  useEffect(() => {
    if (!selectedGenre) return;
    const fetchContent = async () => {
      setResultsLoading(true);
      try {
        const data = await contentService.discover(activeType, {
          with_genres: selectedGenre.id,
          sort_by: 'popularity.desc',
        });
        setResults(data?.results || []);
      } catch (err) {
        console.error('Failed to discover content:', err);
      } finally {
        setResultsLoading(false);
      }
    };
    fetchContent();
  }, [selectedGenre, activeType]);

  return (
    <div className="wv-genres">
      <div className="wv-genres__header">
        <h1 className="wv-genres__title">🎭 Genres</h1>
        <p className="wv-genres__subtitle">Explore content by genre</p>

        <div className="wv-genres__tabs">
          {TYPE_TABS.map((tab) => (
            <button
              key={tab.key}
              className={`wv-genres__tab ${activeType === tab.key ? 'wv-genres__tab--active' : ''}`}
              onClick={() => setActiveType(tab.key)}
            >
              {tab.label}
              {activeType === tab.key && (
                <motion.div className="wv-genres__tab-indicator" layoutId="genre-type-tab" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Genre Tiles */}
      {loading ? (
        <div className="wv-genres__tiles">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 80, borderRadius: 16 }} />
          ))}
        </div>
      ) : (
        <div className="wv-genres__tiles">
          {genres.map((genre, i) => (
            <motion.button
              key={genre.id}
              className={`wv-genres__tile ${selectedGenre?.id === genre.id ? 'wv-genres__tile--active' : ''}`}
              style={{ background: GENRE_COLORS[i % GENRE_COLORS.length] }}
              onClick={() => setSelectedGenre(selectedGenre?.id === genre.id ? null : genre)}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.03 }}
              whileHover={{ scale: 1.05, y: -4 }}
              whileTap={{ scale: 0.97 }}
            >
              {genre.name}
            </motion.button>
          ))}
        </div>
      )}

      {/* Results */}
      {selectedGenre && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="wv-genres__results-header">
            <h2 className="wv-genres__results-title">
              {selectedGenre.name} {activeType === 'movie' ? 'Movies' : 'Series'}
            </h2>
            <button
              className="wv-genres__clear-btn"
              onClick={() => { setSelectedGenre(null); setResults([]); }}
            >
              Clear
            </button>
          </div>

          <div className="wv-genres__grid">
            {resultsLoading ? (
              [...Array(12)].map((_, i) => (
                <div key={i} className="skeleton" style={{ width: '100%', aspectRatio: '2/3', borderRadius: 16 }} />
              ))
            ) : results.length === 0 ? (
              <div className="wv-genres__empty">
                <span className="wv-genres__empty-icon">📭</span>
                <p>No content found for this genre</p>
              </div>
            ) : (
              results.map((item, i) => (
                <MediaCard key={item.id} item={item} type={activeType} index={i} />
              ))
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
