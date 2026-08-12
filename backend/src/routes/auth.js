const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const db = require('../db');
const { makeId } = require('../utils/id');
const { JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

const registerSchema = z.object({
  agencyName: z.string().min(2),
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
});

// Register a new agency + its first admin user
router.post('/register', (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }
  const { agencyName, name, email, password } = parsed.data;

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }

  const agencyId = makeId('agency');
  const userId = makeId('user');
  const passwordHash = bcrypt.hashSync(password, 10);

  db.prepare('INSERT INTO agencies (id, name) VALUES (?, ?)').run(agencyId, agencyName);
  db.prepare(
    'INSERT INTO users (id, agency_id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(userId, agencyId, name, email, passwordHash, 'admin');

  const token = jwt.sign(
    { userId, agencyId, role: 'admin', name, email },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.status(201).json({
    token,
    user: { id: userId, name, email, role: 'admin', agencyId, agencyName },
  });
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

router.post('/login', (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  const { email, password } = parsed.data;

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const agency = db.prepare('SELECT * FROM agencies WHERE id = ?').get(user.agency_id);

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
});

module.exports = router;
