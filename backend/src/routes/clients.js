const express = require('express');
const { z } = require('zod');
const db = require('../db');
const { makeId } = require('../utils/id');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

const clientSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  careLevel: z.string().optional(),
  emergencyContactName: z.string().optional(),
  emergencyContactPhone: z.string().optional(),
  notes: z.string().optional(),
});

// List all clients for the agency
router.get('/', (req, res) => {
  const rows = db
    .prepare('SELECT * FROM clients WHERE agency_id = ? ORDER BY created_at DESC')
    .all(req.user.agencyId);
  res.json(rows);
});

// Get a single client
router.get('/:id', (req, res) => {
  const row = db
    .prepare('SELECT * FROM clients WHERE id = ? AND agency_id = ?')
    .get(req.params.id, req.user.agencyId);
  if (!row) return res.status(404).json({ error: 'Client not found' });
  res.json(row);
});

// Create a client
router.post('/', (req, res) => {
  const parsed = clientSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const d = parsed.data;
  const id = makeId('client');
  db.prepare(
    `INSERT INTO clients (id, agency_id, first_name, last_name, address, phone, email, care_level, emergency_contact_name, emergency_contact_phone, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id, req.user.agencyId, d.firstName, d.lastName, d.address || null, d.phone || null,
    d.email || null, d.careLevel || null, d.emergencyContactName || null,
    d.emergencyContactPhone || null, d.notes || null
  );
  const row = db.prepare('SELECT * FROM clients WHERE id = ?').get(id);
  res.status(201).json(row);
});

// Update a client
router.put('/:id', (req, res) => {
  const existing = db
    .prepare('SELECT * FROM clients WHERE id = ? AND agency_id = ?')
    .get(req.params.id, req.user.agencyId);
  if (!existing) return res.status(404).json({ error: 'Client not found' });

  const parsed = clientSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const d = { ...existing, ...parsed.data };

  db.prepare(
    `UPDATE clients SET first_name=?, last_name=?, address=?, phone=?, email=?, care_level=?,
     emergency_contact_name=?, emergency_contact_phone=?, notes=?, status=? WHERE id=?`
  ).run(
    d.firstName ?? d.first_name, d.lastName ?? d.last_name, d.address, d.phone, d.email,
    d.careLevel ?? d.care_level, d.emergencyContactName ?? d.emergency_contact_name,
    d.emergencyContactPhone ?? d.emergency_contact_phone, d.notes, d.status, req.params.id
  );
  const row = db.prepare('SELECT * FROM clients WHERE id = ?').get(req.params.id);
  res.json(row);
});

// Delete (deactivate) a client
router.delete('/:id', (req, res) => {
  const existing = db
    .prepare('SELECT * FROM clients WHERE id = ? AND agency_id = ?')
    .get(req.params.id, req.user.agencyId);
  if (!existing) return res.status(404).json({ error: 'Client not found' });
  db.prepare("UPDATE clients SET status='inactive' WHERE id=?").run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
