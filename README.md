# TaskFlow — Team Task Manager

A full-stack team task management application with role-based access control.

## Tech Stack

- **Backend**: Node.js + Express + SQLite (via better-sqlite3)
- **Frontend**: React 18 + Vite + React Router
- **Auth**: JWT tokens + bcrypt password hashing
- **Deployment**: Railway (monorepo)

## Features

- JWT Authentication (Signup / Login)
- Role-Based Access: Admin vs Member
- Projects: create, view, delete (admin only)
- Tasks: create, assign, filter by status/priority/overdue
- Dashboard: stats, my tasks, recent projects
- Members: invite, change roles, remove (admin only)
- REST API with proper validation and foreign keys

---

## Local Development

### Prerequisites
- Node.js 18+
- npm

### Step 1: Clone and install

```bash
git clone <your-repo-url>
cd taskflow
npm run install:all
```

### Step 2: Start backend

```bash
cd backend
cp ../.env.example .env   # Edit JWT_SECRET
npm run dev
# API runs at http://localhost:4000
```

### Step 3: Start frontend

```bash
cd frontend
npm run dev
# App runs at http://localhost:5173
```

The frontend proxies `/api` to `:4000` via Vite config.

### Demo accounts (auto-seeded)

| Email | Password | Role |
|-------|----------|------|
| admin@demo.com | password123 | Admin |
| member@demo.com | password123 | Member |
| jordan@demo.com | password123 | Member |

---

## REST API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/signup | Register new user |
| POST | /api/auth/login | Login, returns JWT |
| GET | /api/auth/me | Get current user |

### Tasks (requires Bearer token)
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | /api/tasks | Admin: all tasks. Member: own tasks |
| GET | /api/tasks/:id | Task detail |
| POST | /api/tasks | Create task |
| PUT | /api/tasks/:id | Update task |
| DELETE | /api/tasks/:id | Delete task |

Query params: `?status=todo&priority=high&project_id=1&assignee_id=2`

### Projects (requires Bearer token)
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | /api/projects | All users |
| GET | /api/projects/:id | All users (includes tasks) |
| POST | /api/projects | Admin only |
| PUT | /api/projects/:id | Admin only |
| DELETE | /api/projects/:id | Admin only |

### Users (requires Bearer token)
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | /api/users | Admin: all. Member: self |
| GET | /api/users/stats | Admin only |
| GET | /api/users/my-stats | Own stats |
| POST | /api/users | Admin only |
| PATCH | /api/users/:id/role | Admin only |
| DELETE | /api/users/:id | Admin only |

---

## Deploy to Railway

### Step 1: Push to GitHub

```bash
cd taskflow
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/taskflow.git
git push -u origin main
```

### Step 2: Create Railway project

1. Go to [railway.app](https://railway.app) and sign in
2. Click **New Project** → **Deploy from GitHub repo**
3. Select your `taskflow` repository
4. Railway will auto-detect the `railway.toml` configuration

### Step 3: Set environment variables

In Railway dashboard → your service → **Variables**, add:

```
JWT_SECRET=your-strong-random-secret-here-at-least-32-chars
NODE_ENV=production
PORT=4000
```

> Generate a strong secret: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

### Step 4: Deploy

Railway will automatically:
1. Install backend + frontend dependencies
2. Build the React frontend (`npm run build --prefix frontend`)
3. Start the Express server which serves the built React app
4. Run database migrations and seed demo data

### Step 5: Get your URL

Railway assigns a public URL like: `https://taskflow-production-xxxx.up.railway.app`

Set this in Railway variables if you want strict CORS:
```
CLIENT_URL=https://taskflow-production-xxxx.up.railway.app
```

### Persistent Storage (SQLite on Railway)

Railway's filesystem is ephemeral by default. For a persistent database:

**Option A (Recommended):** Add a Railway Volume
- Railway Dashboard → your service → **Volumes** → Add volume → mount at `/data`
- Set env var: `DB_PATH=/data/taskflow.db`

**Option B:** Migrate to PostgreSQL
- Add a PostgreSQL plugin in Railway
- Replace `better-sqlite3` with `pg` and update queries

---

## Project Structure

```
taskflow/
├── railway.toml           # Railway deployment config
├── package.json           # Root scripts
├── backend/
│   ├── server.js          # Express app entry
│   ├── db.js              # SQLite setup + seeding
│   ├── middleware/
│   │   └── auth.js        # JWT auth + role middleware
│   └── routes/
│       ├── auth.js        # /api/auth/*
│       ├── tasks.js       # /api/tasks/*
│       ├── projects.js    # /api/projects/*
│       └── users.js       # /api/users/*
└── frontend/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── App.jsx        # Routes
        ├── main.jsx       # Entry
        ├── index.css      # Global styles
        ├── context/
        │   └── AuthContext.jsx
        ├── utils/
        │   └── api.js     # API client
        ├── components/
        │   ├── Layout.jsx  # Sidebar + nav
        │   ├── TaskItem.jsx
        │   └── TaskModal.jsx
        └── pages/
            ├── AuthPage.jsx
            ├── Dashboard.jsx
            ├── Tasks.jsx
            ├── Projects.jsx
            └── Members.jsx
```
