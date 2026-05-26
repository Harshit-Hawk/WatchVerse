import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTrackingStore } from '@/store/trackingStore';
import { contentService, animeService } from '@/services/content';
import MediaCard from '@/components/media/MediaCard';
import './TrackingPage.css';

const TABS = [
  { id: 'watching', label: 'Watching' },
  { id: 'plan_to_watch', label: 'Plan to Watch' },
  { id: 'completed', label: 'Completed' },
  { id: 'paused', label: 'Paused' },
  { id: 'dropped', label: 'Dropped' }
];

export default function TrackingPage() {
  const { entries, fetchEntries, loading: trackingLoading } = useTrackingStore();
  const [activeTab, setActiveTab] = useState('watching');
  const [populatedMedia, setPopulatedMedia] = useState({});
  const [loadingMedia, setLoadingMedia] = useState(false);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  // Fetch full media details for entries
  useEffect(() => {
    const fetchMediaDetails = async () => {
      setLoadingMedia(true);
      const newPopulated = { ...populatedMedia };
      
      const filteredEntries = entries.filter(e => e.status === activeTab);
      
      for (const entry of filteredEntries) {
        if (!newPopulated[entry.media_id]) {
          try {
            const [type, id] = entry.media_id.split('-');
            let data = null;
            if (type === 'movie') data = await contentService.getMovie(id);
            else if (type === 'tv') data = await contentService.getTV(id);
            else if (type === 'anime') data = await animeService.getDetails(id);
            
            if (data) {
              // Standardize format for MediaCard
              if (type === 'anime') {
                data = {
                  id: data.id,
                  title: data.title?.english || data.title?.romaji,
                  poster_path: data.coverImage?.large, // AniList URL, MediaCard might need adjustment if using tmdb getImageUrl
                  media_type: 'anime',
                  vote_average: data.averageScore ? data.averageScore / 10 : 0
                };
              }
              newPopulated[entry.media_id] = data;
            }
          } catch (e) {
            console.error('Failed to fetch media for', entry.media_id, e);
          }
        }
      }
      
      setPopulatedMedia(newPopulated);
      setLoadingMedia(false);
    };

    if (entries.length > 0) {
      fetchMediaDetails();
    }
  }, [entries, activeTab]);

  const displayedEntries = entries.filter(e => e.status === activeTab);

  return (
    <div className="wv-tracking-page">
      <div className="wv-tracking-page__header">
        <h1 className="wv-tracking-page__title">My List</h1>
        
        <div className="wv-tracking-page__tabs">
          {TABS.map(tab => (
            <button
              key={tab.id}
              className={`wv-tracking-page__tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
              {activeTab === tab.id && (
                <motion.div className="wv-tracking-page__tab-indicator" layoutId="tracking-tab" />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="wv-tracking-page__content">
        {trackingLoading ? (
          <div className="wv-tracking-page__grid">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="skeleton" style={{ width: 180, height: 270, borderRadius: 16 }} />
            ))}
          </div>
        ) : displayedEntries.length === 0 ? (
          <div className="wv-tracking-page__empty">
            <span className="wv-tracking-page__empty-icon">📺</span>
            <p>No items in {TABS.find(t => t.id === activeTab)?.label}</p>
          </div>
        ) : (
          <div className="wv-tracking-page__grid">
            {displayedEntries.map(entry => {
              const media = populatedMedia[entry.media_id];
              return media ? (
                <div key={entry.id} className="wv-tracking-page__item">
                  <MediaCard item={media} type={entry.media_type} />
                  {/* Small progress indicator below card */}
                  <div className="wv-tracking-page__item-meta">
                    {entry.rating > 0 && <span className="wv-tracking-page__item-rating">★ {entry.rating}/10</span>}
                    {entry.progress > 0 && <span className="wv-tracking-page__item-progress">EP {entry.progress}</span>}
                  </div>
                </div>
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
