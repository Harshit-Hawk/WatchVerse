import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiPlayCircle, HiFilm } from 'react-icons/hi2';
import { useTrackingStore } from '@/store/trackingStore';
import { contentService, animeService, getImageUrl } from '@/services/content';
import './ContinueWatchingPage.css';

export default function ContinueWatchingPage() {
  const navigate = useNavigate();
  const { entries, fetchEntries, loading: trackingLoading } = useTrackingStore();
  const [populatedMedia, setPopulatedMedia] = useState({});
  const [loadingMedia, setLoadingMedia] = useState(false);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const watchingEntries = entries.filter(e => e.status === 'watching');

  // Fetch full media details for entries
  useEffect(() => {
    const fetchMediaDetails = async () => {
      if (watchingEntries.length === 0) return;
      setLoadingMedia(true);
      const newPopulated = { ...populatedMedia };

      for (const entry of watchingEntries) {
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
                vote_average: d.averageScore ? d.averageScore / 10 : 0,
                number_of_episodes: d.episodes,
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

  const handleCardClick = (entry) => {
    const [type, id] = entry.media_id.split('-');
    if (type === 'movie') navigate(`/app/movie/${id}`);
    else if (type === 'tv') navigate(`/app/series/${id}`);
    else navigate(`/app/anime/${id}`);
  };

  return (
    <div className="wv-continue">
      <div className="wv-continue__header">
        <h1 className="wv-continue__title">
          <HiPlayCircle style={{ color: 'var(--color-accent-light)' }} /> Continue Watching
        </h1>
        <p className="wv-continue__subtitle">
          {watchingEntries.length} item{watchingEntries.length !== 1 ? 's' : ''} in progress
        </p>
      </div>

      {trackingLoading ? (
        <div className="wv-continue__grid">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="skeleton" style={{ height: 152, borderRadius: 16 }} />
          ))}
        </div>
      ) : watchingEntries.length === 0 ? (
        <div className="wv-continue__empty">
          <span className="wv-continue__empty-icon">▶️</span>
          <p>Nothing in progress</p>
          <p style={{ fontSize: 14, color: 'var(--color-text-muted)', marginTop: 8 }}>
            Start tracking a show or movie to see it here.
          </p>
        </div>
      ) : (
        <div className="wv-continue__grid">
          {watchingEntries.map((entry, i) => {
            const media = populatedMedia[entry.media_id];
            const [type] = entry.media_id.split('-');
            const title = media?.title || media?.name || entry.media_id;
            const posterSrc = type === 'anime'
              ? media?.poster_path
              : getImageUrl(media?.poster_path, 'w185');
            const totalEp = entry.total_episodes || media?.number_of_episodes || 0;
            const progress = entry.progress || 0;
            const percentage = totalEp > 0 ? Math.min((progress / totalEp) * 100, 100) : 0;

            return (
              <motion.div
                key={entry.id}
                className="wv-continue__card"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                onClick={() => handleCardClick(entry)}
              >
                <div className="wv-continue__card-inner">
                  <div className="wv-continue__card-poster">
                    {posterSrc ? (
                      <img src={posterSrc} alt={title} />
                    ) : (
                      <div className="wv-continue__card-poster-fallback">
                        <HiFilm />
                      </div>
                    )}
                  </div>
                  <div className="wv-continue__card-info">
                    <h3 className="wv-continue__card-title line-clamp-1">{title}</h3>
                    <p className="wv-continue__card-type">{type}</p>
                    {type !== 'movie' && (
                      <p className="wv-continue__card-ep">
                        Episode {progress}{totalEp > 0 ? ` / ${totalEp}` : ''}
                      </p>
                    )}
                    <div className="wv-continue__progress">
                      <div
                        className="wv-continue__progress-bar"
                        style={{ width: `${type === 'movie' ? 50 : percentage}%` }}
                      />
                    </div>
                    <div className="wv-continue__progress-label">
                      <span>{type === 'movie' ? 'In Progress' : `${progress} watched`}</span>
                      {totalEp > 0 && <span>{Math.round(percentage)}%</span>}
                    </div>
                  </div>
                </div>
                {entry.rating > 0 && (
                  <div style={{
                    padding: '0 16px 12px',
                    fontSize: 12,
                    color: 'var(--color-accent-light)',
                    fontWeight: 600,
                  }}>
                    ★ {entry.rating}/10
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
