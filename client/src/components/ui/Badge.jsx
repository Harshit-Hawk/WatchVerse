import './Badge.css';

const STATUS_COLORS = {
  watching: 'accent',
  completed: 'success',
  planned: 'info',
  dropped: 'error',
  default: 'default',
};

export default function Badge({ children, variant = 'default', status, size = 'md', className = '' }) {
  const color = status ? STATUS_COLORS[status] || 'default' : variant;
  return (
    <span className={`wv-badge wv-badge--${color} wv-badge--${size} ${className}`}>
      {children}
    </span>
  );
}

export function RatingBadge({ rating, className = '' }) {
  const color = rating >= 7 ? 'success' : rating >= 5 ? 'warning' : 'error';
  return (
    <span className={`wv-badge wv-badge--${color} wv-badge--sm wv-badge--rating ${className}`}>
      ★ {rating?.toFixed(1)}
    </span>
  );
}
