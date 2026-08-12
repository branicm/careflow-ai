const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const { pool } = require('../db');
const { makeId } = require('../utils/id');
const { JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

const registerSchema = z.object({
  agencyName: z.string().min(2),
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
});

router.post('/register', async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0].message });
    }
    const { agencyName, name, email, password } = parsed.data;

    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const agencyId = makeId('agency');
    const userId = makeId('user');
    const passwordHash = bcrypt.hashSync(password, 10);

    await pool.query('INSERT INTO agencies (id, name) VALUES ($1, $2)', [agencyId, agencyName]);
    await pool.query(
      'INSERT INTO users (id, agency_id, name, email, password_hash, role) VALUES ($1, $2, $3, $4, $5, $6)',
      [userId, agencyId, name, email, passwordHash, 'admin']
    );

    const token = jwt.sign(
      { userId, agencyId, role: 'admin', name, email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: { id: userId, name, email, role: 'admin', agencyId, agencyName },
    });
  } catch (err) {
    next(err);
  }
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

router.post('/login', async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    const { email, password } = parsed.data;

    const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = userResult.rows[0];
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const agencyResult = await pool.query('SELECT * FROM agencies WHERE id = $1', [user.agency_id]);
    const agency = agencyResult.rows[0];

    const token = jwt.sign(
      { userId: user.id, agencyId: user.agency_id, role: user.role, name: user.name, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        agencyId: user.agency_id,
        agencyName: agency ? agency.name : null,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
