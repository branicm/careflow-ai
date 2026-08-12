import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Field } from './Login';

const emptyForm = { firstName: '', lastName: '', phone: '', email: '', address: '', careLevel: '', emergencyContactName: '', emergencyContactPhone: '', notes: '' };

export default function Clients() {
  const { token } = useAuth();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  function load() {
    setLoading(true);
    api
      .getClients(token)
      .then(setClients)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, [token]);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function openEdit(client) {
    setEditingId(client.id);
    setForm({
      firstName: client.first_name,
      lastName: client.last_name,
      phone: client.phone || '',
      email: client.email || '',
      address: client.address || '',
      careLevel: client.care_level || '',
      emergencyContactName: client.emergency_contact_name || '',
      emergencyContactPhone: client.emergency_contact_phone || '',
      notes: client.notes || '',
    });
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editingId) {
        await api.updateClient(token, editingId, form);
      } else {
        await api.createClient(token, form);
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
    if (!confirm('Mark this client as inactive?')) return;
    await api.deleteClient(token, id);
    load();
  }

  return (
    <div className="p-8 max-w-6xl">
      <header className="flex items-start justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl mb-1" style={{ color: 'var(--color-ink)' }}>Clients</h1>
          <p className="text-sm" style={{ color: 'var(--color-ink-soft)' }}>Everyone your agency currently cares for.</p>
        </div>
        <button className="btn-primary" onClick={openCreate}>+ Add client</button>
      </header>

      {error && <p className="text-sm mb-4" style={{ color: 'var(--color-accent)' }}>{error}</p>}

      <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: 'var(--color-border)' }}>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b" style={{ borderColor: 'var(--color-border)', color: 'var(--color-ink-soft)' }}>
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-5 py-3 font-medium">Phone</th>
              <th className="px-5 py-3 font-medium">Care level</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="px-5 py-8 text-center" style={{ color: 'var(--color-ink-soft)' }}>Loading…</td></tr>
            ) : clients.length === 0 ? (
              <tr><td colSpan={5} className="px-5 py-10 text-center" style={{ color: 'var(--color-ink-soft)' }}>
                No clients yet. Add your first client to get started.
              </td></tr>
            ) : (
              clients.map((c) => (
                <tr key={c.id} className="border-b last:border-0" style={{ borderColor: 'var(--color-border)' }}>
                  <td className="px-5 py-3 font-medium" style={{ color: 'var(--color-ink)' }}>{c.first_name} {c.last_name}</td>
                  <td className="px-5 py-3" style={{ color: 'var(--color-ink-soft)' }}>{c.phone || '—'}</td>
                  <td className="px-5 py-3" style={{ color: 'var(--color-ink-soft)' }}>{c.care_level || '—'}</td>
                  <td className="px-5 py-3">
                    <StatusPill status={c.status} />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button onClick={() => openEdit(c)} className="text-xs font-medium underline mr-3" style={{ color: 'var(--color-primary)' }}>Edit</button>
                    {c.status === 'active' && (
                      <button onClick={() => handleDeactivate(c.id)} className="text-xs font-medium underline" style={{ color: 'var(--color-accent)' }}>Deactivate</button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <Modal onClose={() => setShowForm(false)} title={editingId ? 'Edit client' : 'Add client'}>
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
            <Field label="Address">
              <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </Field>
            <Field label="Care level">
              <select className="input" value={form.careLevel} onChange={(e) => setForm({ ...form, careLevel: e.target.value })}>
                <option value="">Select…</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Emergency contact name">
                <input className="input" value={form.emergencyContactName} onChange={(e) => setForm({ ...form, emergencyContactName: e.target.value })} />
              </Field>
              <Field label="Emergency contact phone">
                <input className="input" value={form.emergencyContactPhone} onChange={(e) => setForm({ ...form, emergencyContactPhone: e.target.value })} />
              </Field>
            </div>
            <Field label="Notes">
              <textarea className="input" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </Field>
            <div className="flex justify-end gap-3 mt-2">
              <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving…' : 'Save client'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

export function StatusPill({ status }) {
  const active = status === 'active';
  return (
    <span
      className="inline-flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full"
      style={{
        backgroundColor: active ? 'rgba(47,111,99,0.1)' : 'rgba(0,0,0,0.05)',
        color: active ? 'var(--color-primary)' : 'var(--color-ink-soft)',
      }}
    >
      {status}
    </span>
  );
}

export function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <div
        className="bg-white rounded-xl border max-w-lg w-full max-h-[90vh] overflow-y-auto p-6"
        style={{ borderColor: 'var(--color-border)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-display text-lg mb-4" style={{ color: 'var(--color-ink)' }}>{title}</h2>
        {children}
      </div>
    </div>
  );
}
