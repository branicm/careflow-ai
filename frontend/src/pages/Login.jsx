import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api.login({ email, password });
      login(data.token, data.user);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ backgroundColor: 'var(--color-bg)' }}>
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 justify-center mb-8">
          <span className="pulse-dot" />
          <span className="font-display text-2xl" style={{ color: 'var(--color-ink)' }}>CareFlow AI</span>
        </div>

        <div className="bg-white rounded-xl border p-8" style={{ borderColor: 'var(--color-border)' }}>
          <h1 className="font-display text-xl mb-1" style={{ color: 'var(--color-ink)' }}>Welcome back</h1>
          <p className="text-sm mb-6" style={{ color: 'var(--color-ink-soft)' }}>Sign in to your agency dashboard.</p>

          {error && (
            <div className="mb-4 text-sm rounded-lg px-3 py-2" style={{ backgroundColor: '#FBEAE5', color: 'var(--color-accent)' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Field label="Email">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input"
                placeholder="you@agency.com"
              />
            </Field>
            <Field label="Password">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input"
                placeholder="••••••••"
              />
            </Field>
            <button type="submit" disabled={loading} className="btn-primary mt-2">
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm mt-6" style={{ color: 'var(--color-ink-soft)' }}>
          Setting up a new agency?{' '}
          <Link to="/register" className="font-medium underline" style={{ color: 'var(--color-primary)' }}>
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium" style={{ color: 'var(--color-ink)' }}>{label}</span>
      {children}
    </label>
  );
}
