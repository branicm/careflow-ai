import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Field } from './Login';
import { Modal, StatusPill } from './Clients';

const emptyForm = { firstName: '', lastName: '', phone: '', email: '', certifications: '', hourlyRate: '' };

export default function Caregivers() {
  const { token } = useAuth();
  const [caregivers, setCaregivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  function load() {
    setLoading(true);
    api
      .getCaregivers(token)
      .then(setCaregivers)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, [token]);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function openEdit(cg) {
    setEditingId(cg.id);
    setForm({
      firstName: cg.first_name,
      lastName: cg.last_name,
      phone: cg.phone || '',
      email: cg.email || '',
      certifications: cg.certifications || '',
      hourlyRate: cg.hourly_rate ?? '',
    });
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = { ...form, hourlyRate: form.hourlyRate === '' ? undefined : Number(form.hourlyRate) };
      if (editingId) {
        await api.updateCaregiver(token, editingId, payload);
      } else {
        await api.createCaregiver(token, payload);
      }
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeactivate(id) {
    if (!confirm('Mark this caregiver as inactive?')) return;
    await api.deleteCaregiver(token, id);
    load();
  }

  return (
    <div className="p-8 max-w-6xl">
      <header className="flex items-start justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl mb-1" style={{ color: 'var(--color-ink)' }}>Caregivers</h1>
          <p className="text-sm" style={{ color: 'var(--color-ink-soft)' }}>Your team of caregivers and their details.</p>
        </div>
        <button className="btn-primary" onClick={openCreate}>+ Add caregiver</button>
      </header>

      {error && <p className="text-sm mb-4" style={{ color: 'var(--color-accent)' }}>{error}</p>}

      <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: 'var(--color-border)' }}>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b" style={{ borderColor: 'var(--color-border)', color: 'var(--color-ink-soft)' }}>
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-5 py-3 font-medium">Phone</th>
              <th className="px-5 py-3 font-medium">Certifications</th>
              <th className="px-5 py-3 font-medium">Rate</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="px-5 py-8 text-center" style={{ color: 'var(--color-ink-soft)' }}>Loading…</td></tr>
            ) : caregivers.length === 0 ? (
              <tr><td colSpan={6} className="px-5 py-10 text-center" style={{ color: 'var(--color-ink-soft)' }}>
                No caregivers yet. Add your first caregiver to get started.
              </td></tr>
            ) : (
              caregivers.map((cg) => (
                <tr key={cg.id} className="border-b last:border-0" style={{ borderColor: 'var(--color-border)' }}>
                  <td className="px-5 py-3 font-medium" style={{ color: 'var(--color-ink)' }}>{cg.first_name} {cg.last_name}</td>
                  <td className="px-5 py-3" style={{ color: 'var(--color-ink-soft)' }}>{cg.phone || '—'}</td>
                  <td className="px-5 py-3" style={{ color: 'var(--color-ink-soft)' }}>{cg.certifications || '—'}</td>
                  <td className="px-5 py-3 font-mono" style={{ color: 'var(--color-ink-soft)' }}>{cg.hourly_rate ? `$${cg.hourly_rate}/hr` : '—'}</td>
                  <td className="px-5 py-3"><StatusPill status={cg.status} /></td>
                  <td className="px-5 py-3 text-right">
                    <button onClick={() => openEdit(cg)} className="text-xs font-medium underline mr-3" style={{ color: 'var(--color-primary)' }}>Edit</button>
                    {cg.status === 'active' && (
                      <button onClick={() => handleDeactivate(cg.id)} className="text-xs font-medium underline" style={{ color: 'var(--color-accent)' }}>Deactivate</button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <Modal onClose={() => setShowForm(false)} title={editingId ? 'Edit caregiver' : 'Add caregiver'}>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <Field label="First name">
                <input required className="input" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
              </Field>
              <Field label="Last name">
                <input required className="input" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Phone">
                <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </Field>
              <Field label="Email">
                <input type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </Field>
            </div>
            <Field label="Certifications">
              <input className="input" placeholder="CNA, CPR, HHA…" value={form.certifications} onChange={(e) => setForm({ ...form, certifications: e.target.value })} />
            </Field>
            <Field label="Hourly rate ($)">
              <input type="number" step="0.01" min="0" className="input" value={form.hourlyRate} onChange={(e) => setForm({ ...form, hourlyRate: e.target.value })} />
            </Field>
            <div className="flex justify-end gap-3 mt-2">
              <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving…' : 'Save caregiver'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
