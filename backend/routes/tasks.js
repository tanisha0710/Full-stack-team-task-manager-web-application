// routes/tasks.js
const express = require('express');
const { body, validationResult } = require('express-validator');
const { db } = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

const TASK_QUERY = `
  SELECT t.*, 
    u1.name as assignee_name, u1.email as assignee_email,
    u2.name as creator_name,
    p.name as project_name
  FROM tasks t
  LEFT JOIN users u1 ON t.assignee_id = u1.id
  LEFT JOIN users u2 ON t.created_by = u2.id
  LEFT JOIN projects p ON t.project_id = p.id
`;

// GET /api/tasks — list tasks
router.get('/', (req, res) => {
  const { status, priority, project_id, assignee_id } = req.query;
  let query = TASK_QUERY + ' WHERE 1=1';
  const params = [];

  // Members can only see their own tasks
  if (req.user.role !== 'admin') {
    query += ' AND t.assignee_id = ?'; params.push(req.user.id);
  }
  if (status) { query += ' AND t.status = ?'; params.push(status); }
  if (priority) { query += ' AND t.priority = ?'; params.push(priority); }
  if (project_id) { query += ' AND t.project_id = ?'; params.push(project_id); }
  if (assignee_id) { query += ' AND t.assignee_id = ?'; params.push(assignee_id); }

  query += ' ORDER BY t.created_at DESC';
  const tasks = db.prepare(query).all(...params);
  res.json(tasks);
});

// GET /api/tasks/:id
router.get('/:id', (req, res) => {
  const task = db.prepare(TASK_QUERY + ' WHERE t.id = ?').get(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  if (req.user.role !== 'admin' && task.assignee_id !== req.user.id) {
    return res.status(403).json({ error: 'Access denied' });
  }
  res.json(task);
});

// POST /api/tasks
router.post('/', [
  body('title').trim().notEmpty().withMessage('Title required'),
  body('priority').optional().isIn(['low','medium','high']),
  body('status').optional().isIn(['todo','in_progress','done']),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { title, description, project_id, assignee_id, priority = 'medium', status = 'todo', due_date } = req.body;

  const result = db.prepare(`
    INSERT INTO tasks (title, description, project_id, assignee_id, created_by, priority, status, due_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(title, description || null, project_id || null, assignee_id || null, req.user.id, priority, status, due_date || null);

  const task = db.prepare(TASK_QUERY + ' WHERE t.id = ?').get(result.lastInsertRowid);
  res.status(201).json(task);
});

// PUT /api/tasks/:id
router.put('/:id', [
  body('title').optional().trim().notEmpty(),
  body('priority').optional().isIn(['low','medium','high']),
  body('status').optional().isIn(['todo','in_progress','done']),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });

  // Members can only update tasks assigned to them
  if (req.user.role !== 'admin' && task.assignee_id !== req.user.id) {
    return res.status(403).json({ error: 'Access denied' });
  }

  const { title, description, project_id, assignee_id, priority, status, due_date } = req.body;

  db.prepare(`
    UPDATE tasks SET
      title = COALESCE(?, title),
      description = COALESCE(?, description),
      project_id = ?,
      assignee_id = ?,
      priority = COALESCE(?, priority),
      status = COALESCE(?, status),
      due_date = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(
    title || null, description || null,
    project_id !== undefined ? project_id : task.project_id,
    assignee_id !== undefined ? assignee_id : task.assignee_id,
    priority || null, status || null,
    due_date !== undefined ? due_date : task.due_date,
    req.params.id
  );

  res.json(db.prepare(TASK_QUERY + ' WHERE t.id = ?').get(req.params.id));
});

// DELETE /api/tasks/:id
router.delete('/:id', (req, res) => {
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  if (req.user.role !== 'admin' && task.created_by !== req.user.id) {
    return res.status(403).json({ error: 'Access denied' });
  }
  db.prepare('DELETE FROM tasks WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
