import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../utils/api';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateUser, theme, setTheme } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    institution: user?.institution || '',
    studyGoal: user?.studyGoal || 4,
    notificationsEnabled: user?.notificationsEnabled ?? true,
  });
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [saving, setSaving] = useState(false);
  const [savingPass, setSavingPass] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authAPI.updateProfile({ ...form, theme });
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (passForm.newPassword !== passForm.confirm) return toast.error('Passwords do not match');
    if (passForm.newPassword.length < 6) return toast.error('Password must be at least 6 characters');
    setSavingPass(true);
    try {
      await authAPI.changePassword({ currentPassword: passForm.currentPassword, newPassword: passForm.newPassword });
      toast.success('Password changed!');
      setPassForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setSavingPass(false);
    }
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="animate-fade" style={{ maxWidth: 640 }}>
      {/* Avatar section */}
      <div className="card mb-6 text-center">
        <div style={{
          width: 80, height: 80, borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'white', fontWeight: 700, fontSize: '1.75rem',
          margin: '0 auto 1rem'
        }}>
          {initials}
        </div>
        <h2 className="font-bold text-xl">{user?.name}</h2>
        <p className="text-muted text-sm mt-1">{user?.email}</p>
        {user?.institution && <p className="text-muted text-sm">🏫 {user.institution}</p>}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        {['profile', 'password', 'preferences'].map(tab => (
          <button key={tab} className={`btn ${activeTab === tab ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveTab(tab)}>
            {tab === 'profile' ? '👤' : tab === 'password' ? '🔒' : '⚙️'}{' '}
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {activeTab === 'profile' && (
        <div className="card">
          <h3 className="font-bold mb-4">Edit Profile</h3>
          <form onSubmit={handleProfileSave}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Institution / College</label>
              <input className="form-input" placeholder="e.g. MIT, IIT Bombay" value={form.institution} onChange={e => setForm(p => ({ ...p, institution: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Bio</label>
              <textarea className="form-input" rows={3} placeholder="Tell us about yourself..." value={form.bio} onChange={e => setForm(p => ({ ...p, bio: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Daily Study Goal (hours)</label>
              <input type="number" className="form-input" min={1} max={16} value={form.studyGoal} onChange={e => setForm(p => ({ ...p, studyGoal: parseInt(e.target.value) }))} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <><span className="spinner" /> Saving...</> : '💾 Save Profile'}
            </button>
          </form>
        </div>
      )}

      {activeTab === 'password' && (
        <div className="card">
          <h3 className="font-bold mb-4">Change Password</h3>
          <form onSubmit={handlePasswordSave}>
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input type="password" className="form-input" value={passForm.currentPassword} onChange={e => setPassForm(p => ({ ...p, currentPassword: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input type="password" className="form-input" value={passForm.newPassword} onChange={e => setPassForm(p => ({ ...p, newPassword: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <input type="password" className="form-input" value={passForm.confirm} onChange={e => setPassForm(p => ({ ...p, confirm: e.target.value }))} />
              {passForm.confirm && passForm.newPassword !== passForm.confirm && <p className="form-error">Passwords do not match</p>}
            </div>
            <button type="submit" className="btn btn-primary" disabled={savingPass}>
              {savingPass ? <><span className="spinner" /> Changing...</> : '🔒 Change Password'}
            </button>
          </form>
        </div>
      )}

      {activeTab === 'preferences' && (
        <div className="card">
          <h3 className="font-bold mb-4">Preferences</h3>
          <div className="form-group">
            <label className="form-label">Theme</label>
            <div className="flex gap-3">
              {['light', 'dark'].map(t => (
                <button
                  key={t}
                  className={`btn ${theme === t ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setTheme(t)}
                >
                  {t === 'light' ? '☀️ Light' : '🌙 Dark'}
                </button>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Notifications</label>
            <div className="flex items-center gap-3">
              <div
                onClick={() => setForm(p => ({ ...p, notificationsEnabled: !p.notificationsEnabled }))}
                style={{
                  width: 44, height: 24, borderRadius: 99, cursor: 'pointer',
                  background: form.notificationsEnabled ? 'var(--primary)' : 'var(--border)',
                  position: 'relative', transition: 'background 0.2s', flexShrink: 0
                }}
              >
                <div style={{
                  width: 18, height: 18, borderRadius: '50%', background: 'white',
                  position: 'absolute', top: 3,
                  left: form.notificationsEnabled ? 23 : 3,
                  transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
                }} />
              </div>
              <span className="text-sm">{form.notificationsEnabled ? 'Enabled' : 'Disabled'}</span>
            </div>
            <p className="form-hint">Get reminders for revision sessions and exam countdowns</p>
          </div>
          <button className="btn btn-primary" onClick={handleProfileSave} disabled={saving}>
            {saving ? <><span className="spinner" /> Saving...</> : '💾 Save Preferences'}
          </button>
        </div>
      )}
    </div>
  );
}
