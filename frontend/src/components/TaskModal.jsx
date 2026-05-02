// src/components/TaskModal.jsx
import { useState, useEffect } from 'react';
import { api } from '../utils/api';

export default function TaskModal({ task, onClose, onSave }) {
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    project_id: task?.project_id || '',
    assignee_id: task?.assignee_id || '',
    priority: task?.priority || 'medium',
    status: task?.status || 'todo',
    due_date: task?.due_date || '',
  });
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.projects.list(), api.users.list()])
      .then(([p, u]) => { setProjects(p); setUsers(u); });
  }, []);

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSave() {
    if (!form.title.trim()) { setError('Title is required'); return; }
    try {
      const payload = {
        ...form,
        project_id: form.project_id ? parseInt(form.project_id) : null,
        assignee_id: form.assignee_id ? parseInt(form.assignee_id) : null,
      };
      if (task?.id) await api.tasks.update(task.id, payload);
      else await api.tasks.create(payload);
      onSave();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete() {
    if (!confirm('Delete this task?')) return;
    await api.tasks.delete(task.id);
    onSave();
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">{task ? 'Edit Task' : 'New Task'}</div>
        {error && <div className="error-msg">{error}</div>}

        <div className="field">
          <label>Task title</label>
          <input name="title" value={form.title} onChange={handleChange} placeholder="Enter task title..." />
        </div>
        <div className="field">
          <label>Description</label>
          <textarea name="description" value={form.description} onChange={handleChange} placeholder="Optional description..." />
        </div>
        <div className="two-col">
          <div className="field">
            <label>Project</label>
            <select name="project_id" value={form.project_id} onChange={handleChange}>
              <option value="">No project</option>
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Assigned to</label>
            <select name="assignee_id" value={form.assignee_id} onChange={handleChange}>
              <option value="">Unassigned</option>
              {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
        </div>
        <div className="two-col">
          <div className="field">
            <label>Priority</label>
            <select name="priority" value={form.priority} onChange={handleChange}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div className="field">
            <label>Due date</label>
            <input type="date" name="due_date" value={form.due_date} onChange={handleChange} />
          </div>
        </div>
        <div className="field">
          <label>Status</label>
          <select name="status" value={form.status} onChange={handleChange}>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>

        <div className="modal-footer">
          {task && <button className="btn btn-danger" onClick={handleDelete}>Delete</button>}
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn btn-accent" onClick={handleSave}>Save Task</button>
        </div>
      </div>
    </div>
  );
}
