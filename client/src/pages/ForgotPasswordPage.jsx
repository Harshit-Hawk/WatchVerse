import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HiEnvelope, HiCheckCircle } from 'react-icons/hi2';
import { useAuthStore } from '@/store/authStore';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import './Auth.css';

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuthStore();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setError('Email is required');
      return;
    }
    setLoading(true);
    setError('');
    const result = await resetPassword(email);
    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else {
      setSent(true);
    }
  };

  if (sent) {
    return (
      <div className="wv-auth-form wv-auth-form--success">
        <div className="wv-auth-form__success-icon">
          <HiCheckCircle />
        </div>
        <h2 className="wv-auth-form__title">Check your email</h2>
        <p className="wv-auth-form__subtitle">
          We've sent a password reset link to <strong>{email}</strong>
        </p>
        <Link to="/login">
          <Button variant="secondary" fullWidth>
            Back to Login
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <form className="wv-auth-form" onSubmit={handleSubmit}>
      <h2 className="wv-auth-form__title">Reset password</h2>
      <p className="wv-auth-form__subtitle">
        Enter your email and we'll send you a reset link
      </p>

      {error && <div className="wv-auth-form__error">{error}</div>}

      <Input
        label="Email"
        type="email"
        placeholder="you@example.com"
        icon={<HiEnvelope />}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <Button type="submit" fullWidth size="lg" loading={loading}>
        Send Reset Link
      </Button>

      <p className="wv-auth-form__footer">
        Remember your password?{' '}
        <Link to="/login" className="wv-auth-form__link wv-auth-form__link--accent">
          Sign in
        </Link>
      </p>
    </form>
  );
}
