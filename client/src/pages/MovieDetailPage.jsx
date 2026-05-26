import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiArrowLeft, HiPlus, HiStar, HiCalendar, HiClock, HiFilm, HiLanguage } from 'react-icons/hi2';
import { contentService, getImageUrl, getBackdropUrl } from '@/services/content';
import { RatingBadge } from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import ContentRow from '@/components/media/ContentRow';
import TrackingModal from '@/components/tracking/TrackingModal';
import { useTrackingStore } from '@/store/trackingStore';
import './DetailPage.css';

export default function MovieDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);

  const { getEntryByMediaId, fetchEntries, entries } = useTrackingStore();
  
  useEffect(() => {
    if (entries.length === 0) fetchEntries();
  }, [fetchEntries, entries.length]);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const data = await contentService.getMovie(id);
        setMovie(data);
      } catch (err) {
        console.error('Failed to fetch movie:', err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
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

  if (!movie) {
    return (
      <div className="wv-detail__empty">
        <p>Movie not found</p>
        <Button onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    );
  }

  const backdrop = getBackdropUrl(movie.backdrop_path);
  const poster = getImageUrl(movie.poster_path, 'w500');
  const year = movie.release_date?.split('-')[0];
  const runtime = movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : null;
  const genres = movie.genres?.map((g) => g.name) || [];
  const cast = movie.credits?.cast?.slice(0, 12) || [];
  const similar = movie.similar?.results?.slice(0, 20) || [];
  const providers = movie['watch/providers']?.results?.US?.flatrate || [];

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
            <img src={poster} alt={movie.title} />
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
          <h1 className="wv-detail__title">{movie.title}</h1>

          <div className="wv-detail__meta">
            {movie.vote_average > 0 && (
              <RatingBadge rating={movie.vote_average} />
            )}
            {year && (
              <span className="wv-detail__meta-item">
                <HiCalendar /> {year}
              </span>
            )}
            {runtime && (
              <span className="wv-detail__meta-item">
                <HiClock /> {runtime}
              </span>
            )}
            {movie.original_language && (
              <span className="wv-detail__meta-item">
                <HiLanguage /> {movie.original_language.toUpperCase()}
              </span>
            )}
          </div>

          {genres.length > 0 && (
            <div className="wv-detail__genres">
              {genres.map((g) => (
                <span key={g} className="wv-detail__genre-chip">{g}</span>
              ))}
            </div>
          )}

          {movie.tagline && (
            <p className="wv-detail__tagline">"{movie.tagline}"</p>
          )}

          <p className="wv-detail__overview">{movie.overview}</p>

          <div className="wv-detail__actions">
            {getEntryByMediaId(`movie-${id}`) ? (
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
        <ContentRow title="Similar Movies" items={similar} type="movie" />
      )}

      <TrackingModal 
        isOpen={isTrackingOpen} 
        onClose={() => setIsTrackingOpen(false)} 
        media={movie} 
      />
    </div>
  );
}
