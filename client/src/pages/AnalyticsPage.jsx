import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { HiChartBar, HiClock, HiCheckCircle, HiFilm, HiFire } from 'react-icons/hi2';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts';
import api from '@/services/api';
import './AnalyticsPage.css';

const PIE_COLORS = ['#7C4DFF', '#00D4FF', '#22C55E', '#F59E0B', '#EF4444', '#A78BFA', '#3B82F6', '#EC4899'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--color-bg-secondary)',
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-md)',
      padding: '10px 14px',
      boxShadow: 'var(--shadow-lg)',
    }}>
      <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 4, color: 'var(--color-text-primary)' }}>{label}</p>
      {payload.map((entry, i) => (
        <p key={i} style={{ fontSize: 12, color: entry.color || 'var(--color-accent-light)' }}>
          {entry.name}: {entry.value} {entry.name === 'minutes' ? 'min' : ''}
        </p>
      ))}
    </div>
  );
};

export default function AnalyticsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const response = await api.get('/analytics/stats');
        setStats(response.data);
      } catch (err) {
        console.error('Analytics fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="wv-analytics">
        <div className="wv-analytics__header">
          <h1 className="wv-analytics__title">
            <HiChartBar style={{ color: 'var(--color-accent-light)' }} /> Analytics
          </h1>
        </div>
        <div className="wv-analytics__stats">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="skeleton" style={{ height: 140, borderRadius: 16 }} />
          ))}
        </div>
        <div className="wv-analytics__charts">
          <div className="skeleton" style={{ height: 350, borderRadius: 16 }} />
          <div className="skeleton" style={{ height: 350, borderRadius: 16 }} />
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="wv-analytics">
        <div className="wv-analytics__loading">
          <p>Unable to load analytics</p>
        </div>
      </div>
    );
  }

  const watchTimeHours = Math.floor(stats.totalWatchTime / 60);
  const watchTimeDays = (stats.totalWatchTime / 1440).toFixed(1);

  const statCards = [
    {
      icon: <HiClock />,
      value: `${watchTimeHours}h`,
      label: `Total Watch Time (${watchTimeDays} days)`,
      color: 'rgba(124, 77, 255, 0.1)',
      iconColor: '#7C4DFF',
    },
    {
      icon: <HiCheckCircle />,
      value: stats.totalCompleted,
      label: 'Completed',
      color: 'rgba(34, 197, 94, 0.1)',
      iconColor: '#22C55E',
    },
    {
      icon: <HiFilm />,
      value: stats.genreDistribution?.length || 0,
      label: 'Genres Explored',
      color: 'rgba(0, 212, 255, 0.1)',
      iconColor: '#00D4FF',
    },
    {
      icon: <HiFire />,
      value: stats.activityData?.filter(d => d.minutes > 0).length || 0,
      label: 'Active Days This Week',
      color: 'rgba(245, 158, 11, 0.1)',
      iconColor: '#F59E0B',
    },
  ];

  return (
    <div className="wv-analytics">
      <div className="wv-analytics__header">
        <h1 className="wv-analytics__title">
          <HiChartBar style={{ color: 'var(--color-accent-light)' }} /> Analytics
        </h1>
        <p className="wv-analytics__subtitle">Your entertainment stats at a glance</p>
      </div>

      {/* Stat Cards */}
      <div className="wv-analytics__stats">
        {statCards.map((card, i) => (
          <motion.div
            key={i}
            className="wv-analytics__stat-card"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <div
              className="wv-analytics__stat-icon"
              style={{ background: card.color, color: card.iconColor }}
            >
              {card.icon}
            </div>
            <div className="wv-analytics__stat-value">{card.value}</div>
            <div className="wv-analytics__stat-label">{card.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="wv-analytics__charts">
        {/* Activity Bar Chart */}
        <motion.div
          className="wv-analytics__chart-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="wv-analytics__chart-title">
            📊 Weekly Activity
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={stats.activityData || []} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis
                dataKey="name"
                stroke="var(--color-text-muted)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="var(--color-text-muted)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${v}m`}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
              <Bar
                dataKey="minutes"
                name="minutes"
                fill="url(#barGradient)"
                radius={[6, 6, 0, 0]}
                maxBarSize={40}
              />
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7C4DFF" />
                  <stop offset="100%" stopColor="#00D4FF" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Genre Pie Chart */}
        <motion.div
          className="wv-analytics__chart-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h3 className="wv-analytics__chart-title">
            🎭 Genre Distribution
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={stats.genreDistribution || []}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={4}
                dataKey="value"
                nameKey="name"
                stroke="none"
              >
                {(stats.genreDistribution || []).map((entry, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                verticalAlign="bottom"
                iconSize={10}
                iconType="circle"
                formatter={(value) => (
                  <span style={{ color: 'var(--color-text-secondary)', fontSize: 12, fontWeight: 500 }}>
                    {value}
                  </span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </div>
  );
}
