// src/components/TaskItem.jsx
import { useState } from 'react';
import { api } from '../utils/api';
import TaskModal from './TaskModal';

function isOverdue(task) {
  return task.status !== 'done' && task.due_date && new Date(task.due_date) < new Date();
}

export default function TaskItem({ task, onRefresh }) {
  const [editing, setEditing] = useState(false);
  const over = isOverdue(task);

  async function toggle() {
    await api.tasks.update(task.id, { status: task.status === 'done' ? 'todo' : 'done' });
    onRefresh();
  }

  return (
    <>
      <div className="task-item" onClick={() => setEditing(true)}>
        <div className={`task-check ${task.status === 'done' ? 'done' : ''}`}
          onClick={e => { e.stopPropagation(); toggle(); }}>
          {task.status === 'done' && '✓'}
        </div>
        <div className="task-body">
          <div className={`task-title ${task.status === 'done' ? 'struck' : ''}`}>{task.title}</div>
          <div className="task-meta">
            <span className={`badge badge-${over ? 'overdue' : task.status === 'done' ? 'done' : task.status === 'in_progress' ? 'progress' : 'todo'}`}>
              {over ? 'Overdue' : task.status === 'done' ? 'Done' : task.status === 'in_progress' ? 'In Progress' : 'To Do'}
            </span>
            <span className={`badge badge-pri-${task.priority}`}>{task.priority}</span>
            {task.project_name && <span>{task.project_name}</span>}
            {task.assignee_name && <span>{task.assignee_name}</span>}
            {task.due_date && <span>{task.due_date}</span>}
          </div>
        </div>
      </div>
      {editing && <TaskModal task={task} onClose={() => setEditing(false)} onSave={() => { setEditing(false); onRefresh(); }} />}
    </>
  );
}
