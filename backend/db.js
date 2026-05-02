// db.js — SQLite database initialization
const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'taskflow.db');
const db = new Database(DB_PATH);

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'member' CHECK(role IN ('admin','member')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      due_date TEXT,
      created_by INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (created_by) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS project_members (
      project_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      PRIMARY KEY (project_id, user_id),
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      project_id INTEGER,
      assignee_id INTEGER,
      created_by INTEGER NOT NULL,
      priority TEXT NOT NULL DEFAULT 'medium' CHECK(priority IN ('low','medium','high')),
      status TEXT NOT NULL DEFAULT 'todo' CHECK(status IN ('todo','in_progress','done')),
      due_date TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL,
      FOREIGN KEY (assignee_id) REFERENCES users(id) ON DELETE SET NULL,
      FOREIGN KEY (created_by) REFERENCES users(id)
    );
  `);

  // Seed demo data if empty
  const userCount = db.prepare('SELECT COUNT(*) as c FROM users').get().c;
  if (userCount === 0) {
    const bcrypt = require('bcryptjs');
    const hash = bcrypt.hashSync('password123', 10);

    const insertUser = db.prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)');
    const admin = insertUser.run('Alex Johnson', 'admin@demo.com', hash, 'admin');
    const member1 = insertUser.run('Sam Rivera', 'member@demo.com', hash, 'member');
    const member2 = insertUser.run('Jordan Lee', 'jordan@demo.com', hash, 'member');

    const insertProject = db.prepare('INSERT INTO projects (name, description, due_date, created_by) VALUES (?, ?, ?, ?)');
    const p1 = insertProject.run('Website Redesign', 'Revamp the company website with modern UI', '2025-07-01', admin.lastInsertRowid);
    const p2 = insertProject.run('Mobile App', 'Build iOS and Android app for customers', '2025-08-15', admin.lastInsertRowid);

    const insertTask = db.prepare(`
      INSERT INTO tasks (title, description, project_id, assignee_id, created_by, priority, status, due_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertTask.run('Design homepage mockup', 'Create Figma wireframes', p1.lastInsertRowid, member1.lastInsertRowid, admin.lastInsertRowid, 'high', 'done', '2025-05-10');
    insertTask.run('Implement navigation', 'Build responsive nav component', p1.lastInsertRowid, member1.lastInsertRowid, admin.lastInsertRowid, 'medium', 'in_progress', '2025-06-15');
    insertTask.run('Set up project repository', 'Init repo and CI/CD', p2.lastInsertRowid, admin.lastInsertRowid, admin.lastInsertRowid, 'high', 'done', '2025-04-01');
    insertTask.run('User auth screens', 'Login, signup, forgot password', p2.lastInsertRowid, member2.lastInsertRowid, admin.lastInsertRowid, 'high', 'todo', '2025-05-20');
    insertTask.run('Write API documentation', 'Document all REST endpoints', p1.lastInsertRowid, member2.lastInsertRowid, admin.lastInsertRowid, 'low', 'todo', '2025-04-05');

    console.log('✅ Demo data seeded');
  }
}

module.exports = { db, initDb };
