// routes/users.js
const express = require('express');
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const { db } = require('../db');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

// GET /api/users — admin sees all, member sees only self
router.get('/', (req, res) => {
  if (req.user.role === 'admin') {
    const users = db.prepare('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC').all();
    res.json(users);
  } else {
    res.json([req.user]);
  }
});

// GET /api/users/stats (admin only)
router.get('/stats', requireAdmin, (req, res) => {
  const total = db.prepare('SELECT COUNT(*) as c FROM tasks').get().c;
  const inProgress = db.prepare("SELECT COUNT(*) as c FROM tasks WHERE status = 'in_progress'").get().c;
  const done = db.prepare("SELECT COUNT(*) as c FROM tasks WHERE status = 'done'").get().c;
  const overdue = db.prepare(`
    SELECT COUNT(*) as c FROM tasks
    WHERE status != 'done' AND due_date < date('now')
  `).get().c;
  const projects = db.prepare('SELECT COUNT(*) as c FROM projects').get().c;
  const members = db.prepare('SELECT COUNT(*) as c FROM users').get().c;
  res.json({ total, inProgress, done, overdue, projects, members });
});

// GET /api/users/my-stats
router.get('/my-stats', (req, res) => {
  const uid = req.user.id;
  const total = db.prepare('SELECT COUNT(*) as c FROM tasks WHERE assignee_id = ?').get(uid).c;
  const inProgress = db.prepare("SELECT COUNT(*) as c FROM tasks WHERE assignee_id = ? AND status = 'in_progress'").get(uid).c;
  const done = db.prepare("SELECT COUNT(*) as c FROM tasks WHERE assignee_id = ? AND status = 'done'").get(uid).c;
  const overdue = db.prepare(`SELECT COUNT(*) as c FROM tasks WHERE assignee_id = ? AND status != 'done' AND due_date < date('now')`).get(uid).c;
  res.json({ total, inProgress, done, overdue });
});

// PATCH /api/users/:id/role (admin only)
router.patch('/:id/role', requireAdmin, [
  body('role').isIn(['admin', 'member']).withMessage('Role must be admin or member'),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const user = db.prepare('SELECT id FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  if (parseInt(req.params.id) === req.user.id) {
    return res.status(400).json({ error: 'Cannot change your own role' });
  }

  db.prepare('UPDATE users SET role = ? WHERE id = ?').run(req.body.role, req.params.id);
  res.json(db.prepare('SELECT id, name, email, role FROM users WHERE id = ?').get(req.params.id));
});

// POST /api/users (admin adds user)
router.post('/', requireAdmin, [
  body('name').trim().notEmpty(),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('role').optional().isIn(['admin', 'member']),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { name, email, password, role = 'member' } = req.body;
  if (db.prepare('SELECT id FROM users WHERE email = ?').get(email)) {
    return res.status(400).json({ error: 'Email already exists' });
  }

  const hashed = bcrypt.hashSync(password, 10);
  const result = db.prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)').run(name, email, hashed, role);
  res.status(201).json(db.prepare('SELECT id, name, email, role FROM users WHERE id = ?').get(result.lastInsertRowid));
});

// DELETE /api/users/:id (admin only)
router.delete('/:id', requireAdmin, (req, res) => {
  if (parseInt(req.params.id) === req.user.id) {
    return res.status(400).json({ error: 'Cannot delete yourself' });
  }
  db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
