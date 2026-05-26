import { useState, useEffect } from 'react';
import { contentService } from '@/services/content';
import HeroSlider from '@/components/media/HeroSlider';
import ContentRow from '@/components/media/ContentRow';
import './HomePage.css';

export default function HomePage() {
  const [trending, setTrending] = useState([]);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [trendingSeries, setTrendingSeries] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [indianMovies, setIndianMovies] = useState([]);
  const [indianSeries, setIndianSeries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [allRes, movieRes, tvRes, topRes, indMovieRes, indTvRes] = await Promise.allSettled([
          contentService.getTrending('all', 'day'),
          contentService.getTrending('movie', 'week'),
          contentService.getTrending('tv', 'week'),
          contentService.discover('movie', { sort_by: 'vote_average.desc', 'vote_count.gte': 500 }),
          contentService.discover('movie', { with_origin_country: 'IN', sort_by: 'popularity.desc' }),
          contentService.discover('tv', { with_origin_country: 'IN', sort_by: 'popularity.desc' }),
        ]);

        if (allRes.status === 'fulfilled') setTrending(allRes.value?.results || []);
        if (movieRes.status === 'fulfilled') setTrendingMovies(movieRes.value?.results || []);
        if (tvRes.status === 'fulfilled') setTrendingSeries(tvRes.value?.results || []);
        if (topRes.status === 'fulfilled') setTopRated(topRes.value?.results || []);
        if (indMovieRes.status === 'fulfilled') setIndianMovies(indMovieRes.value?.results || []);
        if (indTvRes.status === 'fulfilled') setIndianSeries(indTvRes.value?.results || []);
      } catch (err) {
        console.error('Failed to fetch content:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="wv-home">
        <div className="wv-home__hero-skeleton skeleton" />
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="wv-home__row-skeleton">
            <div className="skeleton" style={{ width: 200, height: 24, marginBottom: 16, marginLeft: 32 }} />
            <div className="wv-home__cards-skeleton">
              {[1, 2, 3, 4, 5, 6].map((j) => (
                <div key={j} className="skeleton" style={{ width: 180, height: 270, borderRadius: 16, flexShrink: 0 }} />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="wv-home">
      <HeroSlider items={trending.slice(0, 5)} />

      <div className="wv-home__content">
        <ContentRow
          title="🔥 Trending Today"
          items={trending.slice(0, 20)}
          type="movie"
          viewAllTo="/app/trending"
        />

        <ContentRow
          title="🇮🇳 Popular Indian Movies"
          items={indianMovies.slice(0, 20)}
          type="movie"
        />

        <ContentRow
          title="🎬 Trending Movies"
          items={trendingMovies.slice(0, 20)}
          type="movie"
          viewAllTo="/app/trending"
        />

        <ContentRow
          title="📺 Popular Indian Shows"
          items={indianSeries.slice(0, 20)}
          type="tv"
        />

        <ContentRow
          title="📺 Trending Series"
          items={trendingSeries.slice(0, 20)}
          type="tv"
          viewAllTo="/app/trending"
        />

        <ContentRow
          title="⭐ Top Rated"
          items={topRated.slice(0, 20)}
          type="movie"
        />
      </div>
    </div>
  );
}
