import { motion } from 'framer-motion';
import './Button.css';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  loading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  ...props
}) {
  return (
    <motion.button
      className={`wv-btn wv-btn--${variant} wv-btn--${size} ${fullWidth ? 'wv-btn--full' : ''} ${className}`}
      disabled={disabled || loading}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      {...props}
    >
      {loading && (
        <span className="wv-btn__spinner">
          <svg viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="31.4 31.4" />
          </svg>
        </span>
      )}
      {!loading && icon && <span className="wv-btn__icon">{icon}</span>}
      {children && <span className="wv-btn__label">{children}</span>}
      {!loading && iconRight && <span className="wv-btn__icon wv-btn__icon--right">{iconRight}</span>}
    </motion.button>
  );
}
