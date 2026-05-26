import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiArrowLeft, HiPlus, HiStar, HiCalendar, HiClock, HiFilm, HiLanguage, HiTv } from 'react-icons/hi2';
import { contentService, getImageUrl, getBackdropUrl } from '@/services/content';
import { RatingBadge } from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import ContentRow from '@/components/media/ContentRow';
import TrackingModal from '@/components/tracking/TrackingModal';
import { useTrackingStore } from '@/store/trackingStore';
import './DetailPage.css';

export default function SeriesDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [series, setSeries] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [seasonData, setSeasonData] = useState(null);
  const [seasonLoading, setSeasonLoading] = useState(false);

  const { getEntryByMediaId, fetchEntries, entries } = useTrackingStore();

  useEffect(() => {
    if (entries.length === 0) fetchEntries();
  }, [fetchEntries, entries.length]);

  useEffect(() => {
    const fetchSeries = async () => {
      setLoading(true);
      try {
        const data = await contentService.getTV(id);
        setSeries(data);
        if (data.seasons?.length > 0) {
          const firstRegular = data.seasons.find(s => s.season_number > 0);
          if (firstRegular) setSelectedSeason(firstRegular.season_number);
        }
      } catch (err) {
        console.error('Failed to fetch series:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSeries();
  }, [id]);

  // Fetch season details when selected season changes
  useEffect(() => {
    if (!series || selectedSeason === null) return;
    const fetchSeason = async () => {
      setSeasonLoading(true);
      try {
        const data = await contentService.getSeason(id, selectedSeason);
        setSeasonData(data);
      } catch (err) {
        console.error('Failed to fetch season:', err);
      } finally {
        setSeasonLoading(false);
      }
    };
    fetchSeason();
  }, [id, series, selectedSeason]);

  if (loading) {
    return (
      <div className="wv-detail">
        <div className="wv-detail__backdrop-skeleton skeleton" />
        <div className="wv-detail__body" style={{ padding: 32 }}>
          <div className="skeleton" style={{ width: 200, height: 300, borderRadius: 16 }} />
        </div>
      </div>
    );
  }

  if (!series) {
    return (
      <div className="wv-detail__empty">
        <p>Series not found</p>
        <Button onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    );
  }

  const backdrop = getBackdropUrl(series.backdrop_path);
  const poster = getImageUrl(series.poster_path, 'w500');
  const year = series.first_air_date?.split('-')[0];
  const endYear = series.status === 'Ended' || series.status === 'Canceled'
    ? series.last_air_date?.split('-')[0]
    : 'Present';
  const genres = series.genres?.map((g) => g.name) || [];
  const cast = series.credits?.cast?.slice(0, 12) || [];
  const similar = series.similar?.results?.slice(0, 20) || [];
  const providers = series['watch/providers']?.results?.US?.flatrate || [];
  const seasons = series.seasons?.filter(s => s.season_number > 0) || [];

  return (
    <div className="wv-detail">
      {/* Backdrop */}
      <div className="wv-detail__backdrop">
        {backdrop && <img src={backdrop} alt="" />}
        <div className="wv-detail__backdrop-gradient" />
      </div>

      {/* Back button */}
      <button className="wv-detail__back" onClick={() => navigate(-1)}>
        <HiArrowLeft /> Back
      </button>

      {/* Main content */}
      <div className="wv-detail__body">
        <motion.div
          className="wv-detail__poster"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          {poster ? (
            <img src={poster} alt={series.name} />
          ) : (
            <div className="wv-detail__no-poster"><HiFilm /></div>
          )}
        </motion.div>

        <motion.div
          className="wv-detail__info"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h1 className="wv-detail__title">{series.name}</h1>

          <div className="wv-detail__meta">
            {series.vote_average > 0 && (
              <RatingBadge rating={series.vote_average} />
            )}
            {year && (
              <span className="wv-detail__meta-item">
                <HiCalendar /> {year}{endYear ? ` – ${endYear}` : ''}
              </span>
            )}
            {series.number_of_seasons > 0 && (
              <span className="wv-detail__meta-item">
                <HiTv /> {series.number_of_seasons} Season{series.number_of_seasons > 1 ? 's' : ''}
              </span>
            )}
            {series.number_of_episodes > 0 && (
              <span className="wv-detail__meta-item">
                <HiClock /> {series.number_of_episodes} Episodes
              </span>
            )}
            {series.original_language && (
              <span className="wv-detail__meta-item">
                <HiLanguage /> {series.original_language.toUpperCase()}
              </span>
            )}
          </div>

          {series.status && (
            <div className="wv-detail__genres" style={{ marginBottom: 12 }}>
              <span className="wv-detail__genre-chip" style={{
                background: series.status === 'Returning Series' ? 'rgba(34,197,94,0.2)' : 'var(--color-bg-hover)',
                color: series.status === 'Returning Series' ? 'var(--color-success)' : 'var(--color-text-secondary)',
                border: series.status === 'Returning Series' ? '1px solid rgba(34,197,94,0.3)' : undefined
              }}>
                {series.status}
              </span>
            </div>
          )}

          {genres.length > 0 && (
            <div className="wv-detail__genres">
              {genres.map((g) => (
                <span key={g} className="wv-detail__genre-chip">{g}</span>
              ))}
            </div>
          )}

          {series.tagline && (
            <p className="wv-detail__tagline">"{series.tagline}"</p>
          )}

          <p className="wv-detail__overview">{series.overview}</p>

          <div className="wv-detail__actions">
            {getEntryByMediaId(`tv-${id}`) ? (
              <Button icon={<HiStar />} size="lg" onClick={() => setIsTrackingOpen(true)}>
                Edit Tracking
              </Button>
            ) : (
              <Button icon={<HiPlus />} size="lg" onClick={() => setIsTrackingOpen(true)}>
                Add to Watchlist
              </Button>
            )}
            <Button variant="secondary" icon={<HiStar />} size="lg">
              Rate
            </Button>
          </div>

          {/* Streaming providers */}
          {providers.length > 0 && (
            <div className="wv-detail__providers">
              <h3>Available On</h3>
              <div className="wv-detail__provider-list">
                {providers.map((p) => (
                  <div key={p.provider_id} className="wv-detail__provider" title={p.provider_name}>
                    <img
                      src={getImageUrl(p.logo_path, 'w92')}
                      alt={p.provider_name}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Seasons */}
      {seasons.length > 0 && (
        <section className="wv-detail__section">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
            <h2 className="wv-detail__section-title" style={{ marginBottom: 0 }}>Episodes</h2>
            <select
              value={selectedSeason}
              onChange={(e) => setSelectedSeason(Number(e.target.value))}
              style={{
                background: 'var(--color-bg-elevated)',
                color: 'var(--color-text-primary)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                padding: '8px 16px',
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {seasons.map((s) => (
                <option key={s.season_number} value={s.season_number}>
                  Season {s.season_number} ({s.episode_count} ep)
                </option>
              ))}
            </select>
          </div>

          {seasonLoading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="skeleton" style={{ height: 80, borderRadius: 12 }} />
              ))}
            </div>
          ) : seasonData?.episodes?.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {seasonData.episodes.map((ep) => (
                <motion.div
                  key={ep.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: (ep.episode_number % 20) * 0.03 }}
                  style={{
                    display: 'flex',
                    gap: 16,
                    padding: 16,
                    background: 'var(--color-glass-bg)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-lg)',
                    alignItems: 'center',
                    transition: 'background var(--transition-fast)',
                    cursor: 'default',
                  }}
                  whileHover={{ background: 'rgba(255,255,255,0.06)' }}
                >
                  {ep.still_path ? (
                    <img
                      src={getImageUrl(ep.still_path, 'w300')}
                      alt={ep.name}
                      style={{ width: 160, height: 90, objectFit: 'cover', borderRadius: 'var(--radius-md)', flexShrink: 0 }}
                    />
                  ) : (
                    <div style={{
                      width: 160, height: 90, background: 'var(--color-bg-tertiary)', borderRadius: 'var(--radius-md)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                      color: 'var(--color-text-muted)', fontSize: 24
                    }}>
                      <HiTv />
                    </div>
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 12, color: 'var(--color-text-muted)', fontWeight: 600, marginBottom: 4 }}>
                      Episode {ep.episode_number}
                    </p>
                    <h4 className="line-clamp-1" style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>
                      {ep.name}
                    </h4>
                    <p className="line-clamp-2" style={{ fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                      {ep.overview || 'No description available.'}
                    </p>
                  </div>
                  {ep.vote_average > 0 && (
                    <span style={{
                      fontSize: 13, fontWeight: 700, color: 'var(--color-accent-light)',
                      flexShrink: 0, padding: '4px 10px', background: 'rgba(124,77,255,0.15)',
                      borderRadius: 'var(--radius-full)'
                    }}>
                      ★ {ep.vote_average.toFixed(1)}
                    </span>
                  )}
                </motion.div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: 32 }}>
              No episode data available for this season.
            </p>
          )}
        </section>
      )}

      {/* Cast */}
      {cast.length > 0 && (
        <section className="wv-detail__section">
          <h2 className="wv-detail__section-title">Cast</h2>
          <div className="wv-detail__cast scroll-row">
            {cast.map((person) => (
              <div key={person.id} className="wv-detail__cast-card">
                <div className="wv-detail__cast-photo">
                  {person.profile_path ? (
                    <img src={getImageUrl(person.profile_path, 'w185')} alt={person.name} />
                  ) : (
                    <div className="wv-detail__cast-no-photo">
                      {person.name?.[0]}
                    </div>
                  )}
                </div>
                <p className="wv-detail__cast-name line-clamp-1">{person.name}</p>
                <p className="wv-detail__cast-character line-clamp-1">{person.character}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Similar */}
      {similar.length > 0 && (
        <ContentRow title="Similar Series" items={similar} type="tv" />
      )}

      <TrackingModal
        isOpen={isTrackingOpen}
        onClose={() => setIsTrackingOpen(false)}
        media={{ ...series, media_type: 'tv' }}
      />
    </div>
  );
}
