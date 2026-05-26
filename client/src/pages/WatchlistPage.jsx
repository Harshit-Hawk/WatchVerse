import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { HiBookmark, HiTrash } from 'react-icons/hi2';
import { useTrackingStore } from '@/store/trackingStore';
import { contentService, animeService } from '@/services/content';
import MediaCard from '@/components/media/MediaCard';
import './TrackingPage.css';

export default function WatchlistPage() {
  const { entries, fetchEntries, deleteEntry, loading: trackingLoading } = useTrackingStore();
  const [populatedMedia, setPopulatedMedia] = useState({});
  const [loadingMedia, setLoadingMedia] = useState(false);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const watchlistEntries = entries.filter(e => e.status === 'plan_to_watch');

  // Fetch full media details for entries
  useEffect(() => {
    const fetchMediaDetails = async () => {
      if (watchlistEntries.length === 0) return;
      setLoadingMedia(true);
      const newPopulated = { ...populatedMedia };

      for (const entry of watchlistEntries) {
        if (!newPopulated[entry.media_id]) {
          try {
            const [type, id] = entry.media_id.split('-');
            let data = null;
            if (type === 'movie') data = await contentService.getMovie(id);
            else if (type === 'tv') data = await contentService.getTV(id);
            else if (type === 'anime') {
              const raw = await animeService.getDetails(id);
              const d = raw?.Media || raw;
              data = {
                id: d.id,
                title: d.title?.english || d.title?.romaji,
                poster_path: d.coverImage?.large,
                media_type: 'anime',
                vote_average: d.averageScore ? d.averageScore / 10 : 0
              };
            }
            if (data) newPopulated[entry.media_id] = data;
          } catch (e) {
            console.error('Failed to fetch media for', entry.media_id, e);
          }
        }
      }

      setPopulatedMedia(newPopulated);
      setLoadingMedia(false);
    };

    fetchMediaDetails();
  }, [entries]);

  const handleRemove = async (entryId) => {
    await deleteEntry(entryId);
  };

  return (
    <div className="wv-tracking-page">
      <div className="wv-tracking-page__header">
        <h1 className="wv-tracking-page__title" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <HiBookmark style={{ color: 'var(--color-accent-light)' }} /> Watchlist
        </h1>
        <p style={{ fontSize: 16, color: 'var(--color-text-secondary)', marginTop: 4 }}>
          {watchlistEntries.length} item{watchlistEntries.length !== 1 ? 's' : ''} you plan to watch
        </p>
      </div>

      <div className="wv-tracking-page__content">
        {trackingLoading ? (
          <div className="wv-tracking-page__grid">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="skeleton" style={{ width: 180, height: 270, borderRadius: 16 }} />
            ))}
          </div>
        ) : watchlistEntries.length === 0 ? (
          <div className="wv-tracking-page__empty">
            <span className="wv-tracking-page__empty-icon">📋</span>
            <p>Your watchlist is empty</p>
            <p style={{ fontSize: 14, color: 'var(--color-text-muted)', marginTop: 8 }}>
              Browse trending or search for content to add to your watchlist.
            </p>
          </div>
        ) : (
          <div className="wv-tracking-page__grid">
            {watchlistEntries.map(entry => {
              const media = populatedMedia[entry.media_id];
              return media ? (
                <motion.div
                  key={entry.id}
                  className="wv-tracking-page__item"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <MediaCard item={media} type={entry.media_type} />
                  <div className="wv-tracking-page__item-meta" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 12, color: 'var(--color-text-muted)', textTransform: 'capitalize' }}>
                      {entry.media_type}
                    </span>
                    <button
                      onClick={() => handleRemove(entry.id)}
                      style={{
                        color: 'var(--color-text-muted)',
                        fontSize: 14,
                        transition: 'color var(--transition-fast)',
                        display: 'flex', alignItems: 'center', gap: 4,
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-error)'}
                      onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-text-muted)'}
                      title="Remove from watchlist"
                    >
                      <HiTrash />
                    </button>
                  </div>
                </motion.div>
              ) : (
                <div key={entry.id} className="skeleton" style={{ width: 180, height: 270, borderRadius: 16 }} />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
