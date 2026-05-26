import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiXMark, HiStar, HiTrash } from 'react-icons/hi2';
import { useTrackingStore } from '@/store/trackingStore';
import Button from '@/components/ui/Button';
import './TrackingModal.css';

const STATUS_OPTIONS = [
  { value: 'watching', label: 'Watching' },
  { value: 'completed', label: 'Completed' },
  { value: 'plan_to_watch', label: 'Plan to Watch' },
  { value: 'paused', label: 'Paused' },
  { value: 'dropped', label: 'Dropped' }
];

export default function TrackingModal({ isOpen, onClose, media }) {
  const { getEntryByMediaId, addOrUpdateEntry, deleteEntry, loading } = useTrackingStore();
  const mediaId = `${media?.media_type || (media?.title ? 'movie' : 'tv')}-${media?.id}`;
  
  const existingEntry = getEntryByMediaId(mediaId);

  const [status, setStatus] = useState('plan_to_watch');
  const [rating, setRating] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (isOpen && existingEntry) {
      setStatus(existingEntry.status);
      setRating(existingEntry.rating || 0);
      setProgress(existingEntry.progress || 0);
    } else if (isOpen) {
      setStatus('plan_to_watch');
      setRating(0);
      setProgress(0);
    }
  }, [isOpen, existingEntry]);

  if (!isOpen || !media) return null;

  const title = media.title || media.name || 'Unknown';
  const type = media.media_type || (media.title ? 'movie' : 'tv');

  const handleSave = async () => {
    await addOrUpdateEntry({
      media_id: mediaId,
      media_type: type,
      status,
      rating: rating > 0 ? rating : null,
      progress,
      total_episodes: type === 'tv' && media.number_of_episodes ? media.number_of_episodes : null
    });
    onClose();
  };

  const handleDelete = async () => {
    if (existingEntry?.id) {
      await deleteEntry(existingEntry.id);
      onClose();
    }
  };

  return (
    <AnimatePresence>
      <div className="wv-tracking-modal">
        <motion.div 
          className="wv-tracking-modal__overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />
        <motion.div 
          className="wv-tracking-modal__content glass-strong"
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
        >
          <div className="wv-tracking-modal__header">
            <h2 className="wv-tracking-modal__title line-clamp-1">{title}</h2>
            <button className="wv-tracking-modal__close" onClick={onClose}>
              <HiXMark />
            </button>
          </div>

          <div className="wv-tracking-modal__body">
            {/* Status Select */}
            <div className="wv-tracking-modal__group">
              <label>Status</label>
              <div className="wv-tracking-modal__status-grid">
                {STATUS_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    className={`wv-tracking-modal__status-btn ${status === opt.value ? 'active' : ''}`}
                    onClick={() => setStatus(opt.value)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Rating */}
            <div className="wv-tracking-modal__group">
              <label>Rating</label>
              <div className="wv-tracking-modal__rating">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(star => (
                  <button
                    key={star}
                    className={`wv-tracking-modal__star ${rating >= star ? 'active' : ''}`}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setRating(star)}
                  >
                    <HiStar />
                  </button>
                ))}
                <span className="wv-tracking-modal__rating-value">
                  {rating > 0 ? `${rating}/10` : 'Unrated'}
                </span>
              </div>
            </div>

            {/* Progress (Episodes) */}
            {(type === 'tv' || type === 'anime') && (
              <div className="wv-tracking-modal__group">
                <label>Episodes Watched</label>
                <div className="wv-tracking-modal__progress">
                  <input 
                    type="number" 
                    min="0" 
                    max={media.number_of_episodes || 9999}
                    value={progress}
                    onChange={(e) => setProgress(parseInt(e.target.value) || 0)}
                  />
                  <span>/ {media.number_of_episodes || '?'}</span>
                </div>
              </div>
            )}
          </div>

          <div className="wv-tracking-modal__footer">
            {existingEntry && (
              <Button variant="secondary" onClick={handleDelete} className="wv-tracking-modal__delete">
                <HiTrash /> Remove
              </Button>
            )}
            <div style={{ flex: 1 }} />
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button onClick={handleSave} loading={loading}>Save</Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
