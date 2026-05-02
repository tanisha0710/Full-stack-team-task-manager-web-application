// src/pages/Projects.jsx
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';

export default function Projects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', due_date: '' });

  async function load() { setProjects(await api.projects.list()); }
  useEffect(() => { load(); }, []);

  async function handleCreate(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    await api.projects.create(form);
    setShowModal(false);
    setForm({ name: '', description: '', due_date: '' });
    load();
  }

  async function handleDelete(id) {
    if (!confirm('Delete this project and unlink its tasks?')) return;
    await api.projects.delete(id);
    load();
  }

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Projects</h1><p className="page-sub">Team projects overview</p></div>
        {user.role === 'admin' && <button className="btn btn-accent" onClick={() => setShowModal(true)}>+ New Project</button>}
      </div>

      {projects.length ? (
        <div className="projects-grid">
          {projects.map(p => {
            const pct = p.task_count > 0 ? Math.round((p.done_count / p.task_count) * 100) : 0;
            return (
              <div key={p.id} className="project-card">
                <div className="project-name">{p.name}</div>
                <div className="project-desc">{p.description}</div>
                <div className="progress-bar"><div className="progress-fill" style={{ width: pct + '%' }}></div></div>
                <div className="project-stats">
                  <span>{p.task_count} tasks</span>
                  <span>{p.done_count} done</span>
                  <span>{pct}%</span>
                  {p.due_date && <span>Due {p.due_date}</span>}
                </div>
                {user.role === 'admin' && (
                  <button className="btn" style={{ marginTop: 8, fontSize: 12 }} onClick={() => handleDelete(p.id)}>Delete</button>
                )}
              </div>
            );
          })}
        </div>
      ) : <div className="empty-state">No projects yet.</div>}

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-title">New Project</div>
            <form onSubmit={handleCreate}>
              <div className="field"><label>Project name</label><input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Website Redesign" required /></div>
              <div className="field"><label>Description</label><textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="What is this project about?" /></div>
              <div className="field"><label>Due date</label><input type="date" value={form.due_date} onChange={e => setForm(f => ({ ...f, due_date: e.target.value }))} /></div>
              <div className="modal-footer">
                <button type="button" className="btn" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-accent">Create Project</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
