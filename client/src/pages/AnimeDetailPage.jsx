import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiArrowLeft, HiPlus, HiStar, HiCalendar, HiClock, HiFilm, HiSparkles } from 'react-icons/hi2';
import { animeService } from '@/services/content';
import Button from '@/components/ui/Button';
import TrackingModal from '@/components/tracking/TrackingModal';
import { useTrackingStore } from '@/store/trackingStore';
import './DetailPage.css';

export default function AnimeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [anime, setAnime] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);

  const { getEntryByMediaId, fetchEntries, entries } = useTrackingStore();

  useEffect(() => {
    if (entries.length === 0) fetchEntries();
  }, [fetchEntries, entries.length]);

  useEffect(() => {
    const fetchAnime = async () => {
      setLoading(true);
      try {
        const data = await animeService.getDetails(id);
        setAnime(data?.Media || data);
      } catch (err) {
        console.error('Failed to fetch anime:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnime();
  }, [id]);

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

  if (!anime) {
    return (
      <div className="wv-detail__empty">
        <p>Anime not found</p>
        <Button onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    );
  }

  const title = anime.title?.english || anime.title?.romaji || 'Unknown';
  const nativeTitle = anime.title?.native;
  const banner = anime.bannerImage;
  const cover = anime.coverImage?.extraLarge || anime.coverImage?.large;
  const score = anime.averageScore; // 0-100
  const genres = anime.genres || [];
  const characters = anime.characters?.edges?.slice(0, 12) || [];
  const recommendations = anime.recommendations?.nodes?.filter(n => n.mediaRecommendation) || [];

  // Strip HTML tags from description
  const description = anime.description?.replace(/<[^>]*>/g, '') || '';

  const formatLabel = anime.format?.replace(/_/g, ' ') || '';
  const statusLabel = anime.status?.replace(/_/g, ' ') || '';

  // Build a media-like object for TrackingModal
  const mediaObj = {
    id: anime.id,
    title: title,
    name: title,
    media_type: 'anime',
    poster_path: cover,
    number_of_episodes: anime.episodes,
  };

  return (
    <div className="wv-detail">
      {/* Backdrop (banner) */}
      <div className="wv-detail__backdrop">
        {banner && <img src={banner} alt="" />}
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
          {cover ? (
            <img src={cover} alt={title} />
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
          <h1 className="wv-detail__title">{title}</h1>
          {nativeTitle && (
            <p style={{ fontSize: 16, color: 'var(--color-text-muted)', marginBottom: 16, fontWeight: 500 }}>
              {nativeTitle}
            </p>
          )}

          <div className="wv-detail__meta">
            {score > 0 && (
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                padding: '4px 10px', borderRadius: 'var(--radius-full)', fontWeight: 700, fontSize: 13,
                background: score >= 70 ? 'rgba(34,197,94,0.15)' : score >= 50 ? 'rgba(245,158,11,0.15)' : 'rgba(239,68,68,0.15)',
                color: score >= 70 ? 'var(--color-success)' : score >= 50 ? 'var(--color-warning)' : 'var(--color-error)',
              }}>
                ★ {score}%
              </span>
            )}
            {formatLabel && (
              <span className="wv-detail__meta-item">
                <HiFilm /> {formatLabel}
              </span>
            )}
            {anime.episodes && (
              <span className="wv-detail__meta-item">
                <HiClock /> {anime.episodes} Episode{anime.episodes > 1 ? 's' : ''}
              </span>
            )}
            {anime.duration && (
              <span className="wv-detail__meta-item">
                <HiClock /> {anime.duration} min/ep
              </span>
            )}
            {anime.seasonYear && (
              <span className="wv-detail__meta-item">
                <HiCalendar /> {anime.season ? `${anime.season.charAt(0) + anime.season.slice(1).toLowerCase()} ` : ''}{anime.seasonYear}
              </span>
            )}
          </div>

          {statusLabel && (
            <div className="wv-detail__genres" style={{ marginBottom: 12 }}>
              <span className="wv-detail__genre-chip" style={{
                background: statusLabel === 'RELEASING' ? 'rgba(34,197,94,0.2)' : 'var(--color-bg-hover)',
                color: statusLabel === 'RELEASING' ? 'var(--color-success)' : 'var(--color-text-secondary)',
                border: statusLabel === 'RELEASING' ? '1px solid rgba(34,197,94,0.3)' : undefined
              }}>
                {statusLabel}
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

          <p className="wv-detail__overview">{description}</p>

          <div className="wv-detail__actions">
            {getEntryByMediaId(`anime-${id}`) ? (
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

          {/* Trailer */}
          {anime.trailer?.site === 'youtube' && (
            <div style={{ marginTop: 8 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Trailer</h3>
              <iframe
                width="100%"
                style={{ maxWidth: 560, aspectRatio: '16/9', borderRadius: 'var(--radius-lg)', border: 'none' }}
                src={`https://www.youtube.com/embed/${anime.trailer.id}`}
                title="Trailer"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}
        </motion.div>
      </div>

      {/* Characters */}
      {characters.length > 0 && (
        <section className="wv-detail__section">
          <h2 className="wv-detail__section-title">Characters</h2>
          <div className="wv-detail__cast scroll-row">
            {characters.map(({ node, role }) => (
              <div key={node.id} className="wv-detail__cast-card">
                <div className="wv-detail__cast-photo">
                  {node.image?.large ? (
                    <img src={node.image.large} alt={node.name?.full} />
                  ) : (
                    <div className="wv-detail__cast-no-photo">
                      {node.name?.full?.[0]}
                    </div>
                  )}
                </div>
                <p className="wv-detail__cast-name line-clamp-1">{node.name?.full}</p>
                <p className="wv-detail__cast-character line-clamp-1">{role}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <section className="wv-detail__section">
          <h2 className="wv-detail__section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <HiSparkles style={{ color: 'var(--color-accent-light)' }} /> Recommended
          </h2>
          <div className="wv-detail__cast scroll-row">
            {recommendations.map(({ mediaRecommendation: rec }) => (
              <motion.div
                key={rec.id}
                className="wv-detail__cast-card"
                style={{ cursor: 'pointer', width: 160 }}
                whileHover={{ scale: 1.05, y: -4 }}
                onClick={() => navigate(`/app/anime/${rec.id}`)}
              >
                <div className="wv-detail__cast-photo" style={{ aspectRatio: '2/3' }}>
                  {rec.coverImage?.large ? (
                    <img src={rec.coverImage.large} alt={rec.title?.english || rec.title?.romaji} />
                  ) : (
                    <div className="wv-detail__cast-no-photo"><HiFilm /></div>
                  )}
                </div>
                <p className="wv-detail__cast-name line-clamp-2" style={{ fontSize: 13 }}>
                  {rec.title?.english || rec.title?.romaji}
                </p>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      <TrackingModal
        isOpen={isTrackingOpen}
        onClose={() => setIsTrackingOpen(false)}
        media={mediaObj}
      />
    </div>
  );
}
