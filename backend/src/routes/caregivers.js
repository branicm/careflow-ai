const express = require('express');
const { z } = require('zod');
const { pool } = require('../db');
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

router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT * FROM caregivers WHERE agency_id = $1 ORDER BY created_at DESC',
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
      'SELECT * FROM caregivers WHERE id = $1 AND agency_id = $2',
      [req.params.id, req.user.agencyId]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Caregiver not found' });
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const parsed = caregiverSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
    const d = parsed.data;
    const id = makeId('caregiver');
    const result = await pool.query(
      `INSERT INTO caregivers (id, agency_id, first_name, last_name, phone, email, certifications, hourly_rate)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [id, req.user.agencyId, d.firstName, d.lastName, d.phone || null, d.email || null, d.certifications || null, d.hourlyRate ?? null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const existingResult = await pool.query(
      'SELECT * FROM caregivers WHERE id = $1 AND agency_id = $2',
      [req.params.id, req.user.agencyId]
    );
    const existing = existingResult.rows[0];
    if (!existing) return res.status(404).json({ error: 'Caregiver not found' });

    const parsed = caregiverSchema.partial().safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
    const d = parsed.data;

    const result = await pool.query(
      `UPDATE caregivers SET first_name=$1, last_name=$2, phone=$3, email=$4, certifications=$5, hourly_rate=$6 WHERE id=$7 RETURNING *`,
      [
        d.firstName ?? existing.first_name,
        d.lastName ?? existing.last_name,
        d.phone ?? existing.phone,
        d.email ?? existing.email,
        d.certifications ?? existing.certifications,
        d.hourlyRate ?? existing.hourly_rate,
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
      'SELECT id FROM caregivers WHERE id = $1 AND agency_id = $2',
      [req.params.id, req.user.agencyId]
    );
    if (!existingResult.rows.length) return res.status(404).json({ error: 'Caregiver not found' });
    await pool.query("UPDATE caregivers SET status='inactive' WHERE id=$1", [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
