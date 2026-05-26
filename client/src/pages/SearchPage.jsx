import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { HiMagnifyingGlass, HiXMark } from 'react-icons/hi2';
import { contentService } from '@/services/content';
import MediaCard from '@/components/media/MediaCard';
import './SearchPage.css';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'movie', label: 'Movies' },
  { key: 'tv', label: 'Series' },
];

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const search = useCallback(async (q) => {
    if (!q.trim()) {
      setResults([]);
      setSearched(false);
      return;
    }
    setLoading(true);
    setSearched(true);
    try {
      const data = await contentService.search(q);
      setResults(data?.results || []);
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounce
  useEffect(() => {
    const timer = setTimeout(() => search(query), 400);
    return () => clearTimeout(timer);
  }, [query, search]);

  const filteredResults = activeTab === 'all'
    ? results.filter((r) => ['movie', 'tv'].includes(r.media_type))
    : results.filter((r) => r.media_type === activeTab);

  return (
    <div className="wv-search">
      <div className="wv-search__header">
        <h1 className="wv-search__title">Search</h1>
        <p className="wv-search__subtitle">Find movies, series, and anime</p>

        <div className="wv-search__input-wrapper">
          <HiMagnifyingGlass className="wv-search__input-icon" />
          <input
            type="text"
            className="wv-search__input"
            placeholder="Search for a title..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          {query && (
            <button className="wv-search__clear" onClick={() => setQuery('')}>
              <HiXMark />
            </button>
          )}
        </div>

        {searched && (
          <div className="wv-search__tabs">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                className={`wv-search__tab ${activeTab === tab.key ? 'wv-search__tab--active' : ''}`}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
                {activeTab === tab.key && (
                  <motion.div className="wv-search__tab-indicator" layoutId="search-tab" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="wv-search__results">
        {loading ? (
          <div className="wv-search__grid">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="skeleton" style={{ width: '100%', aspectRatio: '2/3', borderRadius: 16 }} />
            ))}
          </div>
        ) : searched && filteredResults.length === 0 ? (
          <div className="wv-search__empty">
            <span className="wv-search__empty-icon">🎬</span>
            <p>No results found for "{query}"</p>
          </div>
        ) : (
          <div className="wv-search__grid">
            {filteredResults.map((item, i) => (
              <MediaCard key={item.id} item={item} type={item.media_type} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
