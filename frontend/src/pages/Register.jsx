import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Field } from './Login';

export default function Register() {
  const [form, setForm] = useState({ agencyName: '', name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  function update(key) {
    return (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api.register(form);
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
          <h1 className="font-display text-xl mb-1" style={{ color: 'var(--color-ink)' }}>Set up your agency</h1>
          <p className="text-sm mb-6" style={{ color: 'var(--color-ink-soft)' }}>
            You'll be the first admin — invite your team after.
          </p>

          {error && (
            <div className="mb-4 text-sm rounded-lg px-3 py-2" style={{ backgroundColor: '#FBEAE5', color: 'var(--color-accent)' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Field label="Agency name">
              <input required value={form.agencyName} onChange={update('agencyName')} className="input" placeholder="Sunrise Home Care" />
            </Field>
            <Field label="Your name">
              <input required value={form.name} onChange={update('name')} className="input" placeholder="Jane Admin" />
            </Field>
            <Field label="Email">
              <input type="email" required value={form.email} onChange={update('email')} className="input" placeholder="you@agency.com" />
            </Field>
            <Field label="Password">
              <input type="password" required minLength={8} value={form.password} onChange={update('password')} className="input" placeholder="At least 8 characters" />
            </Field>
            <button type="submit" disabled={loading} className="btn-primary mt-2">
              {loading ? 'Creating account…' : 'Create agency account'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm mt-6" style={{ color: 'var(--color-ink-soft)' }}>
          Already have an account?{' '}
          <Link to="/login" className="font-medium underline" style={{ color: 'var(--color-primary)' }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
