import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiPlus, HiStar, HiPlayCircle } from 'react-icons/hi2';
import { getImageUrl } from '@/services/content';
import { useTrackingStore } from '@/store/trackingStore';
import TrackingModal from '@/components/tracking/TrackingModal';
import './MediaCard.css';

export default function MediaCard({ item, type = 'movie', index = 0 }) {
  const navigate = useNavigate();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  
  const { getEntryByMediaId } = useTrackingStore();

  const title = item.title || item.name || 'Unknown';
  const year = (item.release_date || item.first_air_date || '').split('-')[0];
  const rating = item.vote_average;
  const poster = getImageUrl(item.poster_path, 'w342') || item.poster_path; // item.poster_path fallback for AniList
  const mediaType = item.media_type || type;
  
  const existingEntry = getEntryByMediaId(`${mediaType}-${item.id}`);

  const handleClick = () => {
    if (mediaType === 'movie') navigate(`/app/movie/${item.id}`);
    else if (mediaType === 'tv') navigate(`/app/series/${item.id}`);
    else navigate(`/app/anime/${item.id}`);
  };

  return (
    <motion.div
      className="wv-media-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      whileHover={{ scale: 1.04, y: -4 }}
      onClick={handleClick}
    >
      <div className="wv-media-card__poster">
        {!imageLoaded && <div className="wv-media-card__skeleton skeleton" />}
        {poster ? (
          <img
            src={poster}
            alt={title}
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
            style={{ opacity: imageLoaded ? 1 : 0 }}
          />
        ) : (
          <div className="wv-media-card__no-poster">
            <HiPlayCircle />
          </div>
        )}

        {/* Rating badge */}
        {rating > 0 && (
          <span className={`wv-media-card__rating ${rating >= 7 ? 'high' : rating >= 5 ? 'mid' : 'low'}`}>
            <HiStar /> {rating.toFixed(1)}
          </span>
        )}

        {/* Hover overlay */}
        <div className="wv-media-card__overlay">
          <button
            className="wv-media-card__action"
            onClick={(e) => { 
              e.stopPropagation(); 
              setIsTrackingOpen(true);
            }}
            title={existingEntry ? "Edit Tracking" : "Add to Watchlist"}
          >
            {existingEntry ? <HiStar /> : <HiPlus />}
          </button>
        </div>
      </div>

      <div className="wv-media-card__info">
        <h3 className="wv-media-card__title line-clamp-1">{title}</h3>
        <p className="wv-media-card__meta">
          {year}
          {mediaType && (
            <span className="wv-media-card__type">
              {mediaType === 'tv' ? 'Series' : mediaType.charAt(0).toUpperCase() + mediaType.slice(1)}
            </span>
          )}
        </p>
      </div>

      <TrackingModal 
        isOpen={isTrackingOpen} 
        onClose={() => setIsTrackingOpen(false)} 
        media={item} 
      />
    </motion.div>
  );
}
