import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { HiPlay, HiPlus, HiInformationCircle } from 'react-icons/hi2';
import { getBackdropUrl } from '@/services/content';
import Button from '@/components/ui/Button';
import './HeroSlider.css';

export default function HeroSlider({ items = [] }) {
  const [current, setCurrent] = useState(0);
  const navigate = useNavigate();

  const advance = useCallback(() => {
    if (items.length > 0) {
      setCurrent((c) => (c + 1) % items.length);
    }
  }, [items.length]);

  useEffect(() => {
    const timer = setInterval(advance, 8000);
    return () => clearInterval(timer);
  }, [advance]);

  if (items.length === 0) return null;

  const item = items[current];
  const title = item.title || item.name || '';
  const overview = item.overview || '';
  const backdrop = getBackdropUrl(item.backdrop_path);
  const year = (item.release_date || item.first_air_date || '').split('-')[0];
  const type = item.media_type || (item.title ? 'movie' : 'tv');

  const handleDetails = () => {
    if (type === 'movie') navigate(`/app/movie/${item.id}`);
    else navigate(`/app/series/${item.id}`);
  };

  return (
    <div className="wv-hero">
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          className="wv-hero__backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
        >
          {backdrop && <img src={backdrop} alt="" />}
        </motion.div>
      </AnimatePresence>

      <div className="wv-hero__gradient" />

      <div className="wv-hero__content">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            <div className="wv-hero__meta">
              <span className="wv-hero__type">{type === 'movie' ? 'Movie' : 'Series'}</span>
              {year && <span className="wv-hero__year">{year}</span>}
              {item.vote_average > 0 && (
                <span className="wv-hero__rating">★ {item.vote_average.toFixed(1)}</span>
              )}
            </div>

            <h1 className="wv-hero__title">{title}</h1>

            <p className="wv-hero__overview line-clamp-3">{overview}</p>

            <div className="wv-hero__actions">
              <Button icon={<HiPlay />} size="lg" onClick={handleDetails}>
                Details
              </Button>
              <Button variant="secondary" icon={<HiPlus />} size="lg">
                Watchlist
              </Button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Indicators */}
      <div className="wv-hero__indicators">
        {items.slice(0, 5).map((_, i) => (
          <button
            key={i}
            className={`wv-hero__dot ${i === current ? 'wv-hero__dot--active' : ''}`}
            onClick={() => setCurrent(i)}
          />
        ))}
      </div>
    </div>
  );
}
