import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

// Layouts
import AppLayout from '@/layouts/AppLayout';
import AuthLayout from '@/layouts/AuthLayout';
import ProtectedRoute from '@/components/layout/ProtectedRoute';

// Public Pages
import LandingPage from '@/pages/LandingPage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import ForgotPasswordPage from '@/pages/ForgotPasswordPage';

// App Pages
import HomePage from '@/pages/HomePage';
import SearchPage from '@/pages/SearchPage';
import TrendingPage from '@/pages/TrendingPage';
import GenreDiscoveryPage from '@/pages/GenreDiscoveryPage';
import MovieDetailPage from '@/pages/MovieDetailPage';
import SeriesDetailPage from '@/pages/SeriesDetailPage';
import AnimeDetailPage from '@/pages/AnimeDetailPage';
import WatchlistPage from '@/pages/WatchlistPage';
import TrackingPage from '@/pages/TrackingPage';
import ContinueWatchingPage from '@/pages/ContinueWatchingPage';
import RecommendationsPage from '@/pages/RecommendationsPage';
import AnalyticsPage from '@/pages/AnalyticsPage';
import ProfilePage from '@/pages/ProfilePage';
import SettingsPage from '@/pages/SettingsPage';

export default function App() {
  const { initialize, loading } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (loading) {
    return (
      <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center' }}>
        <div className="skeleton" style={{ width: 64, height: 64, borderRadius: '50%' }} />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Landing */}
        <Route path="/" element={<LandingPage />} />

        {/* Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>

        {/* Protected App Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/app" element={<AppLayout />}>
            <Route index element={<HomePage />} />
            <Route path="search" element={<SearchPage />} />
            <Route path="trending" element={<TrendingPage />} />
            <Route path="genres" element={<GenreDiscoveryPage />} />
            
            <Route path="movie/:id" element={<MovieDetailPage />} />
            <Route path="series/:id" element={<SeriesDetailPage />} />
            <Route path="anime/:id" element={<AnimeDetailPage />} />
            <Route path="tracking" element={<TrackingPage />} />

            <Route path="watchlist" element={<WatchlistPage />} />
            <Route path="continue" element={<ContinueWatchingPage />} />
            <Route path="recommendations" element={<RecommendationsPage />} />
            
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/app" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
