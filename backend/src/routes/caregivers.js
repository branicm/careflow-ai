const express = require('express');
const { z } = require('zod');
const db = require('../db');
const { makeId } = require('../utils/id');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

const caregiverSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  certifications: z.string().optional(),
  hourlyRate: z.number().optional(),
});

router.get('/', (req, res) => {
  const rows = db
    .prepare('SELECT * FROM caregivers WHERE agency_id = ? ORDER BY created_at DESC')
    .all(req.user.agencyId);
  res.json(rows);
});

router.get('/:id', (req, res) => {
  const row = db
    .prepare('SELECT * FROM caregivers WHERE id = ? AND agency_id = ?')
    .get(req.params.id, req.user.agencyId);
  if (!row) return res.status(404).json({ error: 'Caregiver not found' });
  res.json(row);
});

router.post('/', (req, res) => {
  const parsed = caregiverSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const d = parsed.data;
  const id = makeId('caregiver');
  db.prepare(
    `INSERT INTO caregivers (id, agency_id, first_name, last_name, phone, email, certifications, hourly_rate)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, req.user.agencyId, d.firstName, d.lastName, d.phone || null, d.email || null, d.certifications || null, d.hourlyRate || null);
  const row = db.prepare('SELECT * FROM caregivers WHERE id = ?').get(id);
  res.status(201).json(row);
});

router.put('/:id', (req, res) => {
  const existing = db
    .prepare('SELECT * FROM caregivers WHERE id = ? AND agency_id = ?')
    .get(req.params.id, req.user.agencyId);
  if (!existing) return res.status(404).json({ error: 'Caregiver not found' });

  const parsed = caregiverSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const d = { ...existing, ...parsed.data };

  db.prepare(
    `UPDATE caregivers SET first_name=?, last_name=?, phone=?, email=?, certifications=?, hourly_rate=?, status=? WHERE id=?`
  ).run(
    d.firstName ?? d.first_name, d.lastName ?? d.last_name, d.phone, d.email,
    d.certifications, d.hourlyRate ?? d.hourly_rate, d.status, req.params.id
  );
  const row = db.prepare('SELECT * FROM caregivers WHERE id = ?').get(req.params.id);
  res.json(row);
});

router.delete('/:id', (req, res) => {
  const existing = db
    .prepare('SELECT * FROM caregivers WHERE id = ? AND agency_id = ?')
    .get(req.params.id, req.user.agencyId);
  if (!existing) return res.status(404).json({ error: 'Caregiver not found' });
  db.prepare("UPDATE caregivers SET status='inactive' WHERE id=?").run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
