// src/pages/Dashboard.jsx
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import TaskItem from '../components/TaskItem';
import TaskModal from '../components/TaskModal';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({});
  const [myTasks, setMyTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [showTaskModal, setShowTaskModal] = useState(false);

  async function load() {
    const [s, t, p] = await Promise.all([
      user.role === 'admin' ? api.users.stats() : api.users.myStats(),
      api.tasks.list(),
      api.projects.list(),
    ]);
    setStats(s);
    setMyTasks(user.role === 'admin' ? t.slice(0, 5) : t.slice(0, 5));
    setProjects(p.slice(0, 4));
  }

  useEffect(() => { load(); }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-sub">Welcome back, {user?.name?.split(' ')[0]}</p>
        </div>
        <button className="btn btn-accent" onClick={() => setShowTaskModal(true)}>+ New Task</button>
      </div>

      <div className="stats-grid">
        <div className="stat-card"><div className="stat-label">Total tasks</div><div className="stat-value">{stats.total || 0}</div></div>
        <div className="stat-card"><div className="stat-label">In progress</div><div className="stat-value warning">{stats.inProgress || 0}</div></div>
        <div className="stat-card"><div className="stat-label">Completed</div><div className="stat-value success">{stats.done || 0}</div></div>
        <div className="stat-card"><div className="stat-label">Overdue</div><div className="stat-value danger">{stats.overdue || 0}</div></div>
      </div>

      <div className="two-col-layout">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">{user.role === 'admin' ? 'Recent tasks' : 'My tasks'}</h3>
            <span className="badge badge-secondary">{myTasks.length} tasks</span>
          </div>
          {myTasks.length ? (
            <div className="task-list">
              {myTasks.map(t => <TaskItem key={t.id} task={t} onRefresh={load} />)}
            </div>
          ) : <div className="empty-state">No tasks yet.</div>}
        </div>

        <div className="card">
          <div className="card-header"><h3 className="card-title">Recent projects</h3></div>
          {projects.length ? projects.map(p => {
            const pct = p.task_count > 0 ? Math.round((p.done_count / p.task_count) * 100) : 0;
            return (
              <div key={p.id} className="project-mini">
                <div className="project-mini-name">{p.name}</div>
                <div className="progress-bar"><div className="progress-fill" style={{ width: pct + '%' }}></div></div>
                <div className="project-mini-stats">{p.done_count}/{p.task_count} tasks · {pct}%</div>
              </div>
            );
          }) : <div className="empty-state">No projects yet.</div>}
        </div>
      </div>

      {showTaskModal && <TaskModal onClose={() => setShowTaskModal(false)} onSave={() => { setShowTaskModal(false); load(); }} />}
    </div>
  );
}
