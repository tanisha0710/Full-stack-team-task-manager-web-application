// src/pages/Members.jsx
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';

export default function Members() {
  const { user: currentUser } = useAuth();
  const [members, setMembers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: 'welcome123', role: 'member' });

  async function load() { setMembers(await api.users.list()); }
  useEffect(() => { load(); }, []);

  async function handleAdd(e) {
    e.preventDefault();
    try {
      await api.users.create(form);
      setShowModal(false);
      setForm({ name: '', email: '', password: 'welcome123', role: 'member' });
      load();
    } catch (err) { alert(err.message); }
  }

  async function toggleRole(m) {
    await api.users.changeRole(m.id, m.role === 'admin' ? 'member' : 'admin');
    load();
  }

  async function handleDelete(id) {
    if (!confirm('Remove this member?')) return;
    await api.users.delete(id);
    load();
  }

  const initials = name => name?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Team Members</h1><p className="page-sub">Manage access and roles</p></div>
        <button className="btn btn-accent" onClick={() => setShowModal(true)}>+ Add Member</button>
      </div>

      <div className="card">
        {members.map(m => (
          <div key={m.id} className="member-row">
            <div className="avatar">{initials(m.name)}</div>
            <div className="member-info">
              <div className="member-name">{m.name}</div>
              <div className="member-email">{m.email}</div>
            </div>
            <span className={`badge badge-${m.role === 'admin' ? 'admin' : 'secondary'}`}>{m.role}</span>
            {m.id !== currentUser.id && <>
              <button className="btn" style={{ fontSize: 11, padding: '3px 8px' }} onClick={() => toggleRole(m)}>
                {m.role === 'admin' ? 'Make Member' : 'Make Admin'}
              </button>
              <button className="btn btn-danger-sm" onClick={() => handleDelete(m.id)}>Remove</button>
            </>}
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-title">Add Member</div>
            <form onSubmit={handleAdd}>
              <div className="field"><label>Full name</label><input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required /></div>
              <div className="field"><label>Email</label><input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required /></div>
              <div className="field"><label>Password</label><input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} /></div>
              <div className="field"><label>Role</label>
                <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-accent">Add Member</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
