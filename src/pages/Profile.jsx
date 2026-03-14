/**
 * @module Profile
 * @description My Profile page — view/edit user info and logout.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUser, FiMail, FiShield, FiLogOut, FiSave, FiEdit2 } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Profile() {
  const { user, logout, updateProfile } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');

  function handleSave() {
    if (!name.trim()) { addToast('Name is required.', 'error'); return; }
    const result = updateProfile({ name: name.trim(), email: email.trim() });
    if (result.success) {
      addToast('Profile updated.', 'success');
      setEditing(false);
    } else {
      addToast(result.error, 'error');
    }
  }

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  return (
    <div className="animate-in" style={{ maxWidth: 600, margin: '0 auto' }}>
      <div className="page-header">
        <h1 className="page-title">My Profile</h1>
        {!editing && (
          <button className="btn btn-secondary" onClick={() => setEditing(true)}>
            <FiEdit2 /> Edit
          </button>
        )}
      </div>

      <div className="glass-card" style={{ padding: 'var(--space-2xl)' }}>
        {/* Avatar */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 'var(--space-2xl)' }}>
          <div className="profile-avatar" style={{ width: 80, height: 80, fontSize: '1.5rem', marginBottom: 'var(--space-md)' }}>
            {initials}
          </div>
          <h2 style={{ fontSize: 'var(--font-xl)', fontWeight: 700 }}>{user?.name}</h2>
          <span style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-sm)' }}>{user?.role}</span>
        </div>

        {/* Fields */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
          <div className="form-group">
            <label htmlFor="prof-name" className="form-label">
              <FiUser style={{ marginRight: 6, verticalAlign: 'middle' }} /> Full Name
            </label>
            <input id="prof-name" type="text" className="form-input" value={name}
              onChange={e => setName(e.target.value)} disabled={!editing} />
          </div>

          <div className="form-group">
            <label htmlFor="prof-email" className="form-label">
              <FiMail style={{ marginRight: 6, verticalAlign: 'middle' }} /> Email
            </label>
            <input id="prof-email" type="email" className="form-input" value={email}
              onChange={e => setEmail(e.target.value)} disabled={!editing} />
          </div>

          <div className="form-group">
            <label className="form-label">
              <FiShield style={{ marginRight: 6, verticalAlign: 'middle' }} /> Login ID
            </label>
            <input type="text" className="form-input" value={user?.loginId || ''} disabled
              style={{ opacity: 0.6 }} />
          </div>

          <div className="form-group">
            <label className="form-label">Role</label>
            <input type="text" className="form-input" value={user?.role || ''} disabled
              style={{ opacity: 0.6 }} />
          </div>

          {editing && (
            <div style={{ display: 'flex', gap: 'var(--space-sm)', marginTop: 'var(--space-md)' }}>
              <button className="btn btn-primary" onClick={handleSave} style={{ flex: 1, justifyContent: 'center' }}>
                <FiSave /> Save Changes
              </button>
              <button className="btn btn-secondary" onClick={() => { setEditing(false); setName(user?.name || ''); setEmail(user?.email || ''); }}>
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      <button className="btn btn-danger" onClick={handleLogout}
        style={{ width: '100%', justifyContent: 'center', marginTop: 'var(--space-xl)' }}>
        <FiLogOut /> Logout
      </button>
    </div>
  );
}
