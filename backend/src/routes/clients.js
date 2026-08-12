const express = require('express');
const { z } = require('zod');
const { pool } = require('../db');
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

router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT * FROM clients WHERE agency_id = $1 ORDER BY created_at DESC',
      [req.user.agencyId]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT * FROM clients WHERE id = $1 AND agency_id = $2',
      [req.params.id, req.user.agencyId]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Client not found' });
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const parsed = clientSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
    const d = parsed.data;
    const id = makeId('client');
    const result = await pool.query(
      `INSERT INTO clients (id, agency_id, first_name, last_name, address, phone, email, care_level, emergency_contact_name, emergency_contact_phone, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [
        id, req.user.agencyId, d.firstName, d.lastName, d.address || null, d.phone || null,
        d.email || null, d.careLevel || null, d.emergencyContactName || null,
        d.emergencyContactPhone || null, d.notes || null,
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const existingResult = await pool.query(
      'SELECT * FROM clients WHERE id = $1 AND agency_id = $2',
      [req.params.id, req.user.agencyId]
    );
    const existing = existingResult.rows[0];
    if (!existing) return res.status(404).json({ error: 'Client not found' });

    const parsed = clientSchema.partial().safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
    const d = parsed.data;

    const result = await pool.query(
      `UPDATE clients SET first_name=$1, last_name=$2, address=$3, phone=$4, email=$5, care_level=$6,
       emergency_contact_name=$7, emergency_contact_phone=$8, notes=$9 WHERE id=$10 RETURNING *`,
      [
        d.firstName ?? existing.first_name,
        d.lastName ?? existing.last_name,
        d.address ?? existing.address,
        d.phone ?? existing.phone,
        d.email ?? existing.email,
        d.careLevel ?? existing.care_level,
        d.emergencyContactName ?? existing.emergency_contact_name,
        d.emergencyContactPhone ?? existing.emergency_contact_phone,
        d.notes ?? existing.notes,
        req.params.id,
      ]
    );
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const existingResult = await pool.query(
      'SELECT id FROM clients WHERE id = $1 AND agency_id = $2',
      [req.params.id, req.user.agencyId]
    );
    if (!existingResult.rows.length) return res.status(404).json({ error: 'Client not found' });
    await pool.query("UPDATE clients SET status='inactive' WHERE id=$1", [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
