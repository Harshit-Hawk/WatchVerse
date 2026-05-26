import { useState } from 'react';
import { HiEye, HiEyeSlash } from 'react-icons/hi2';
import './Input.css';

export default function Input({
  label,
  type = 'text',
  icon,
  error,
  helper,
  className = '',
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className={`wv-input-group ${error ? 'wv-input-group--error' : ''} ${className}`}>
      {label && <label className="wv-input-label">{label}</label>}
      <div className="wv-input-wrapper">
        {icon && <span className="wv-input-icon">{icon}</span>}
        <input
          type={inputType}
          className={`wv-input ${icon ? 'wv-input--with-icon' : ''}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="wv-input-toggle"
            onClick={() => setShowPassword(!showPassword)}
            tabIndex={-1}
          >
            {showPassword ? <HiEyeSlash /> : <HiEye />}
          </button>
        )}
      </div>
      {error && <p className="wv-input-error">{error}</p>}
      {helper && !error && <p className="wv-input-helper">{helper}</p>}
    </div>
  );
}
