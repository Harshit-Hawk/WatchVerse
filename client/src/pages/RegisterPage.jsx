import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HiEnvelope, HiLockClosed, HiUser } from 'react-icons/hi2';
import { useAuthStore } from '@/store/authStore';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import './Auth.css';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, loading, error, clearError } = useAuthStore();
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [formErrors, setFormErrors] = useState({});

  const validate = () => {
    const errors = {};
    if (!form.username) errors.username = 'Username is required';
    else if (form.username.length < 3) errors.username = 'At least 3 characters';
    if (!form.email) errors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errors.email = 'Invalid email';
    if (!form.password) errors.password = 'Password is required';
    else if (form.password.length < 6) errors.password = 'At least 6 characters';
    if (form.password !== form.confirmPassword) errors.confirmPassword = 'Passwords don\'t match';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();
    if (!validate()) return;

    const result = await register(form.email, form.password, form.username);
    if (!result.error) {
      navigate('/app');
    }
  };

  return (
    <form className="wv-auth-form" onSubmit={handleSubmit}>
      <h2 className="wv-auth-form__title">Create account</h2>
      <p className="wv-auth-form__subtitle">Start tracking your entertainment universe</p>

      {error && <div className="wv-auth-form__error">{error}</div>}

      <Input
        label="Username"
        placeholder="cinephile42"
        icon={<HiUser />}
        value={form.username}
        onChange={(e) => setForm({ ...form, username: e.target.value })}
        error={formErrors.username}
        autoComplete="username"
      />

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
        autoComplete="new-password"
      />

      <Input
        label="Confirm Password"
        type="password"
        placeholder="••••••••"
        icon={<HiLockClosed />}
        value={form.confirmPassword}
        onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
        error={formErrors.confirmPassword}
        autoComplete="new-password"
      />

      <Button type="submit" fullWidth size="lg" loading={loading}>
        Create Account
      </Button>

      <p className="wv-auth-form__footer">
        Already have an account?{' '}
        <Link to="/login" className="wv-auth-form__link wv-auth-form__link--accent">
          Sign in
        </Link>
      </p>
    </form>
  );
}
