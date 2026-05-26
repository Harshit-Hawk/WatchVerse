import { Link, Navigate } from 'react-router-dom';
import Button from '@/components/ui/Button';
import { HiArrowRight } from 'react-icons/hi2';
import { useAuthStore } from '@/store/authStore';

export default function LandingPage() {
  const { user } = useAuthStore();

  if (user) {
    return <Navigate to="/app" replace />;
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 24, background: 'var(--color-bg-primary)' }}>
      <h1 style={{ fontSize: '64px', marginBottom: '24px', letterSpacing: '-0.04em' }}>
        Track Every Story.
      </h1>
      <p style={{ fontSize: '20px', color: 'var(--color-text-secondary)', marginBottom: '48px', maxWidth: 600 }}>
        The ultimate AI-powered entertainment tracking platform. Movies, series, and anime — all in one place.
      </p>
      <div style={{ display: 'flex', gap: 16 }}>
        <Link to="/register">
          <Button size="lg" iconRight={<HiArrowRight />}>Get Started</Button>
        </Link>
        <Link to="/login">
          <Button size="lg" variant="secondary">Sign In</Button>
        </Link>
      </div>
    </div>
  );
}
