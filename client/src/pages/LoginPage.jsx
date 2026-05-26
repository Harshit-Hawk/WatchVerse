import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HiEnvelope, HiLockClosed } from 'react-icons/hi2';
import { useAuthStore } from '@/store/authStore';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import './Auth.css';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, loading, error, clearError } = useAuthStore();
  const [form, setForm] = useState({ email: '', password: '' });
  const [formErrors, setFormErrors] = useState({});

  const validate = () => {
    const errors = {};
    if (!form.email) errors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errors.email = 'Invalid email';
    if (!form.password) errors.password = 'Password is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();
    if (!validate()) return;

    const result = await login(form.email, form.password);
    if (!result.error) {
      navigate('/app');
    }
  };

  return (
    <form className="wv-auth-form" onSubmit={handleSubmit}>
      <h2 className="wv-auth-form__title">Welcome back</h2>
      <p className="wv-auth-form__subtitle">Sign in to continue your journey</p>

      {error && <div className="wv-auth-form__error">{error}</div>}

      <Input
        label="Email"
        type="email"
        placeholder="you@example.com"
        icon={<HiEnvelope />}
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
        error={formErrors.email}
        autoComplete="email"
      />

      <Input
        label="Password"
        type="password"
        placeholder="••••••••"
        icon={<HiLockClosed />}
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
        error={formErrors.password}
        autoComplete="current-password"
      />

      <div className="wv-auth-form__actions">
        <Link to="/forgot-password" className="wv-auth-form__link">
          Forgot password?
        </Link>
      </div>

      <Button type="submit" fullWidth size="lg" loading={loading}>
        Sign In
      </Button>

      <p className="wv-auth-form__footer">
        Don't have an account?{' '}
        <Link to="/register" className="wv-auth-form__link wv-auth-form__link--accent">
          Create one
        </Link>
      </p>
    </form>
  );
}
