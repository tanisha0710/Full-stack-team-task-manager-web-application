// src/pages/Tasks.jsx
import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import TaskItem from '../components/TaskItem';
import TaskModal from '../components/TaskModal';

const FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'To Do', value: 'todo' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Done', value: 'done' },
];

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);

  async function load() {
    const params = filter !== 'all' ? { status: filter } : {};
    setTasks(await api.tasks.list(params));
  }

  useEffect(() => { load(); }, [filter]);

  const today = new Date();
  const visible = filter === 'overdue'
    ? tasks.filter(t => t.status !== 'done' && t.due_date && new Date(t.due_date) < today)
    : tasks;

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">All Tasks</h1><p className="page-sub">Manage and track tasks</p></div>
        <button className="btn btn-accent" onClick={() => setShowModal(true)}>+ New Task</button>
      </div>

      <div className="filter-bar">
        {[...FILTERS, { label: 'Overdue', value: 'overdue' }].map(f => (
          <button key={f.value} className={`filter-btn ${filter === f.value ? 'active' : ''}`}
            onClick={() => setFilter(f.value)}>{f.label}</button>
        ))}
      </div>

      <div className="task-list">
        {visible.length
          ? visible.map(t => <TaskItem key={t.id} task={t} onRefresh={load} />)
          : <div className="empty-state">No tasks found.</div>}
      </div>

      {showModal && <TaskModal onClose={() => setShowModal(false)} onSave={() => { setShowModal(false); load(); }} />}
    </div>
  );
}
