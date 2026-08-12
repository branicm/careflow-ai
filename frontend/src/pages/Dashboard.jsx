import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { token, user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getDashboardSummary(token)
      .then(setSummary)
      .catch((e) => setError(e.message));
  }, [token]);

  const cards = summary
    ? [
        { label: 'Active clients', value: summary.activeClients, accent: 'var(--color-primary)' },
        { label: 'Active caregivers', value: summary.activeCaregivers, accent: 'var(--color-primary)' },
        { label: "Shifts today", value: summary.shiftsToday, accent: 'var(--color-warning)' },
        { label: 'Open invoices', value: `$${summary.openInvoicesTotal.toFixed(2)}`, accent: 'var(--color-accent)' },
      ]
    : [];

  return (
    <div className="p-8 max-w-6xl">
      <header className="mb-8">
        <p className="text-sm mb-1" style={{ color: 'var(--color-ink-soft)' }}>
          {greeting()}, {user?.name?.split(' ')[0]}
        </p>
        <h1 className="font-display text-3xl" style={{ color: 'var(--color-ink)' }}>
          {user?.agencyName} overview
        </h1>
      </header>

      {error && <p className="text-sm" style={{ color: 'var(--color-accent)' }}>{error}</p>}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {cards.length === 0 && !error
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-24 rounded-xl bg-white border animate-pulse" style={{ borderColor: 'var(--color-border)' }} />
            ))
          : cards.map((c) => (
              <div key={c.label} className="rounded-xl bg-white border p-5" style={{ borderColor: 'var(--color-border)' }}>
                <div className="text-2xl font-display mb-1" style={{ color: 'var(--color-ink)' }}>{c.value}</div>
                <div className="text-xs uppercase tracking-wide" style={{ color: 'var(--color-ink-soft)' }}>{c.label}</div>
              </div>
            ))}
      </div>

      <div className="rounded-xl bg-white border p-6" style={{ borderColor: 'var(--color-border)' }}>
        <h2 className="font-display text-lg mb-3" style={{ color: 'var(--color-ink)' }}>Getting started</h2>
        <ol className="space-y-2 text-sm" style={{ color: 'var(--color-ink-soft)' }}>
          <li>1. Add your clients under <strong>Clients</strong>.</li>
          <li>2. Add your caregivers under <strong>Caregivers</strong>.</li>
          <li>3. Scheduling, clock-in/out, AI care notes, billing, and reports are next up — this dashboard will grow with each module we build.</li>
        </ol>
      </div>
    </div>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}
