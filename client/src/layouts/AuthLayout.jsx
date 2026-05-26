import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import './AuthLayout.css';

export default function AuthLayout() {
  const { user } = useAuthStore();

  if (user) {
    return <Navigate to="/app" replace />;
  }

  return (
    <div className="wv-auth-layout">
      <div className="wv-auth-layout__backdrop">
        <div className="wv-auth-layout__gradient" />
        <div className="wv-auth-layout__grid" />
      </div>
      <div className="wv-auth-layout__content">
        <div className="wv-auth-layout__card glass-strong">
          <div className="wv-auth-layout__logo">
            <span className="wv-auth-layout__logo-icon">▶</span>
            <h1 className="wv-auth-layout__logo-text">WatchVerse</h1>
          </div>
          <p className="wv-auth-layout__tagline">Track Every Story.</p>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
