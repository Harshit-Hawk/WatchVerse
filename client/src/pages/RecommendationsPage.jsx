import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiSparkles, HiStar, HiArrowPath, HiFilm } from 'react-icons/hi2';
import api from '@/services/api';
import { getImageUrl } from '@/services/content';
import './RecommendationsPage.css';

export default function RecommendationsPage() {
  const navigate = useNavigate();
  const [recs, setRecs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRecommendations = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/ai/recommendations');
      setRecs(response.data || []);
    } catch (err) {
      console.error('Recommendations error:', err);
      if (err.status === 503) {
        setError('ai_unavailable');
      } else {
        setError('generic');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const handleCardClick = (rec) => {
    const type = rec.media_type;
    const id = rec.id || rec.media_id;
    if (type === 'movie') navigate(`/app/movie/${id}`);
    else if (type === 'tv') navigate(`/app/series/${id}`);
    else navigate(`/app/anime/${id}`);
  };

  return (
    <div className="wv-recs">
      <div className="wv-recs__header">
        <h1 className="wv-recs__title">
          <HiSparkles style={{ color: 'var(--color-accent-light)' }} />
          <span className="gradient-text">For You</span>
        </h1>
        <p className="wv-recs__subtitle">
          AI-powered recommendations based on your watch history, powered by Gemini
        </p>
      </div>

      {loading ? (
        <div className="wv-recs__loading">
          <div className="wv-recs__loading-icon">
            <HiSparkles style={{ color: 'var(--color-accent)' }} />
          </div>
          <p className="wv-recs__loading-text">Analyzing your taste...</p>
          <p className="wv-recs__loading-subtext">Our AI is crafting personalized picks just for you</p>
          <div style={{ display: 'flex', gap: 8, marginTop: 32 }}>
            {[0, 1, 2].map(i => (
              <motion.div
                key={i}
                style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--color-accent)' }}
                animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
                transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
              />
            ))}
          </div>
        </div>
      ) : error === 'ai_unavailable' ? (
        <div className="wv-recs__error">
          <span className="wv-recs__error-icon">🤖</span>
          <h2 className="wv-recs__error-title">AI Service Unavailable</h2>
          <p className="wv-recs__error-text">
            The Gemini API key is not configured. Ask the project admin to add <code>GEMINI_API_KEY</code> to the <code>.env</code> file.
          </p>
        </div>
      ) : error ? (
        <div className="wv-recs__error">
          <span className="wv-recs__error-icon">😕</span>
          <h2 className="wv-recs__error-title">Something went wrong</h2>
          <p className="wv-recs__error-text">
            We couldn't fetch your recommendations right now. Please try again.
          </p>
          <button className="wv-recs__refresh" onClick={fetchRecommendations}>
            <HiArrowPath /> Try Again
          </button>
        </div>
      ) : recs.length === 0 ? (
        <div className="wv-recs__error">
          <span className="wv-recs__error-icon">📺</span>
          <h2 className="wv-recs__error-title">No recommendations yet</h2>
          <p className="wv-recs__error-text">
            Start tracking some movies and shows, and we'll personalize your picks!
          </p>
        </div>
      ) : (
        <>
          <div className="wv-recs__grid">
            {recs.map((rec, i) => {
              const posterSrc = rec.media_type === 'anime'
                ? rec.poster_path
                : getImageUrl(rec.poster_path, 'w342') || rec.poster_path;
              const title = rec.title || rec.name || 'Unknown';
              const rating = rec.vote_average;

              return (
                <motion.div
                  key={`${rec.media_id || rec.id}-${i}`}
                  className="wv-recs__card"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  onClick={() => handleCardClick(rec)}
                >
                  <div className="wv-recs__card-inner">
                    <div className="wv-recs__card-poster">
                      {posterSrc ? (
                        <img src={posterSrc} alt={title} />
                      ) : (
                        <div className="wv-recs__card-poster-fallback">
                          <HiFilm />
                        </div>
                      )}
                    </div>
                    <div className="wv-recs__card-info">
                      <h3 className="wv-recs__card-title line-clamp-2">{title}</h3>
                      <span className="wv-recs__card-type">
                        {rec.media_type === 'tv' ? 'Series' : rec.media_type}
                      </span>
                      {rec.reason && (
                        <p className="wv-recs__card-reason line-clamp-3">{rec.reason}</p>
                      )}
                      {rating > 0 && (
                        <div className="wv-recs__card-meta">
                          <span className="wv-recs__card-rating">
                            <HiStar /> {typeof rating === 'number' ? rating.toFixed(1) : rating}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
          <div style={{ textAlign: 'center', marginTop: 40 }}>
            <button className="wv-recs__refresh" onClick={fetchRecommendations}>
              <HiArrowPath /> Get New Recommendations
            </button>
          </div>
        </>
      )}
    </div>
  );
}
