import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { HiUser, HiCalendar, HiBookmark, HiCheckCircle, HiClock, HiStar } from 'react-icons/hi2';
import { useAuthStore } from '@/store/authStore';
import { useTrackingStore } from '@/store/trackingStore';
import './ProfilePage.css';

export default function ProfilePage() {
  const { user } = useAuthStore();
  const { entries, fetchEntries } = useTrackingStore();

  useEffect(() => {
    if (entries.length === 0) fetchEntries();
  }, [fetchEntries, entries.length]);

  const username = user?.user_metadata?.username || user?.email?.split('@')[0] || 'User';
  const email = user?.email || 'No email';
  const initial = username[0]?.toUpperCase() || 'U';

  // Calculate stats from tracking entries
  const totalTracked = entries.length;
  const totalCompleted = entries.filter(e => e.status === 'completed').length;
  const totalWatching = entries.filter(e => e.status === 'watching').length;
  const ratedEntries = entries.filter(e => e.rating > 0);
  const avgRating = ratedEntries.length > 0
    ? (ratedEntries.reduce((sum, e) => sum + e.rating, 0) / ratedEntries.length).toFixed(1)
    : '—';

  // Recent activity (last 5 entries by updated_at)
  const recentActivity = [...entries]
    .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
    .slice(0, 5);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'watching': return { icon: <HiClock />, bg: 'rgba(124,77,255,0.15)', color: '#7C4DFF' };
      case 'completed': return { icon: <HiCheckCircle />, bg: 'rgba(34,197,94,0.15)', color: '#22C55E' };
      case 'plan_to_watch': return { icon: <HiBookmark />, bg: 'rgba(59,130,246,0.15)', color: '#3B82F6' };
      case 'dropped': return { icon: <HiStar />, bg: 'rgba(239,68,68,0.15)', color: '#EF4444' };
      case 'paused': return { icon: <HiClock />, bg: 'rgba(245,158,11,0.15)', color: '#F59E0B' };
      default: return { icon: <HiBookmark />, bg: 'rgba(255,255,255,0.05)', color: 'var(--color-text-muted)' };
    }
  };

  const formatRelativeTime = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffMin = Math.floor(diffMs / 60000);
    const diffHrs = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHrs < 24) return `${diffHrs}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const statusLabel = (status) => {
    switch (status) {
      case 'watching': return 'Watching';
      case 'completed': return 'Completed';
      case 'plan_to_watch': return 'Added to Watchlist';
      case 'dropped': return 'Dropped';
      case 'paused': return 'Paused';
      default: return 'Tracked';
    }
  };

  return (
    <div className="wv-profile">
      <div className="wv-profile__header">
        <h1 className="wv-profile__title">Profile</h1>
      </div>

      {/* User Card */}
      <motion.div
        className="wv-profile__user-card"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="wv-profile__avatar">{initial}</div>
        <div className="wv-profile__user-info">
          <h2 className="wv-profile__username">{username}</h2>
          <p className="wv-profile__email">{email}</p>
          <p className="wv-profile__member-since">
            <HiCalendar /> Member since {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </p>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="wv-profile__stats">
        {[
          { value: totalTracked, label: 'Tracked', color: 'var(--color-accent-light)' },
          { value: totalCompleted, label: 'Completed', color: 'var(--color-success)' },
          { value: totalWatching, label: 'Watching', color: 'var(--color-info)' },
          { value: avgRating, label: 'Avg Rating', color: 'var(--color-warning)' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            className="wv-profile__stat"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.06 }}
          >
            <div className="wv-profile__stat-value" style={{ color: stat.color }}>{stat.value}</div>
            <div className="wv-profile__stat-label">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Recent Activity */}
      <h3 className="wv-profile__section-title">
        <HiClock style={{ color: 'var(--color-accent-light)' }} /> Recent Activity
      </h3>

      {recentActivity.length === 0 ? (
        <div className="wv-profile__empty-activity">
          No activity yet. Start tracking some content!
        </div>
      ) : (
        <div className="wv-profile__activity-list">
          {recentActivity.map((entry, i) => {
            const { icon, bg, color } = getStatusIcon(entry.status);
            return (
              <motion.div
                key={entry.id}
                className="wv-profile__activity-item"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.05 }}
              >
                <div className="wv-profile__activity-icon" style={{ background: bg, color }}>
                  {icon}
                </div>
                <span className="wv-profile__activity-text">
                  <strong>{statusLabel(entry.status)}</strong> — {entry.media_id}
                  {entry.rating > 0 && <span style={{ color: 'var(--color-warning)', marginLeft: 8 }}>★ {entry.rating}/10</span>}
                </span>
                <span className="wv-profile__activity-time">
                  {formatRelativeTime(entry.updated_at)}
                </span>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
