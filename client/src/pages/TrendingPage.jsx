import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { contentService, animeService } from '@/services/content';
import MediaCard from '@/components/media/MediaCard';
import './TrendingPage.css';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'movie', label: 'Movies' },
  { key: 'tv', label: 'Series' },
  { key: 'anime', label: 'Anime' },
];

const WINDOWS = [
  { key: 'day', label: 'Today' },
  { key: 'week', label: 'This Week' },
];

export default function TrendingPage() {
  const [activeTab, setActiveTab] = useState('all');
  const [timeWindow, setTimeWindow] = useState('day');
  const [results, setResults] = useState([]);
  const [animeResults, setAnimeResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrending = async () => {
      setLoading(true);
      try {
        if (activeTab === 'anime') {
          const data = await animeService.getTrending();
          const mapped = (data?.Page?.media || []).map((a) => ({
            id: a.id,
            title: a.title?.english || a.title?.romaji,
            poster_path: a.coverImage?.large,
            vote_average: a.averageScore ? a.averageScore / 10 : 0,
            media_type: 'anime',
          }));
          setAnimeResults(mapped);
          setResults([]);
        } else {
          const type = activeTab === 'all' ? 'all' : activeTab;
          const data = await contentService.getTrending(type, timeWindow);
          setResults(data?.results || []);
          setAnimeResults([]);
        }
      } catch (err) {
        console.error('Trending fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTrending();
  }, [activeTab, timeWindow]);

  const displayItems = activeTab === 'anime' ? animeResults : results;

  return (
    <div className="wv-trending">
      <div className="wv-trending__header">
        <h1 className="wv-trending__title">🔥 Trending</h1>
        <p className="wv-trending__subtitle">Discover what everyone is watching right now</p>

        <div className="wv-trending__controls">
          <div className="wv-trending__tabs">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                className={`wv-trending__tab ${activeTab === tab.key ? 'wv-trending__tab--active' : ''}`}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
                {activeTab === tab.key && (
                  <motion.div className="wv-trending__tab-indicator" layoutId="trending-tab" />
                )}
              </button>
            ))}
          </div>

          {activeTab !== 'anime' && (
            <div className="wv-trending__window-toggle">
              {WINDOWS.map((w) => (
                <button
                  key={w.key}
                  className={`wv-trending__window-btn ${timeWindow === w.key ? 'wv-trending__window-btn--active' : ''}`}
                  onClick={() => setTimeWindow(w.key)}
                >
                  {w.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="wv-trending__grid">
        {loading
          ? [...Array(20)].map((_, i) => (
              <div key={i} className="skeleton" style={{ width: '100%', aspectRatio: '2/3', borderRadius: 16 }} />
            ))
          : displayItems.length === 0
            ? (
                <div className="wv-trending__empty">
                  <span className="wv-trending__empty-icon">📭</span>
                  <p>Nothing trending right now</p>
                </div>
              )
            : displayItems.map((item, i) => (
                <MediaCard key={item.id} item={item} type={item.media_type || activeTab} index={i} />
              ))}
      </div>
    </div>
  );
}
