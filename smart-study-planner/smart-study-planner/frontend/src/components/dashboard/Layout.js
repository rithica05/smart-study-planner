import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const NAV_ITEMS = [
  { label: 'Dashboard', icon: '🏠', path: '/dashboard', section: 'main' },
  { label: 'My Subjects', icon: '📚', path: '/subjects', section: 'main' },
  { label: 'Study Planner', icon: '📅', path: '/planner', section: 'main' },
  { label: 'Topics', icon: '📋', path: '/topics', section: 'study' },
  { label: 'Revision', icon: '🔁', path: '/revision', section: 'study' },
  { label: 'Progress', icon: '📊', path: '/progress', section: 'study' },
  { label: 'Calendar', icon: '🗓️', path: '/calendar', section: 'study' },
  { label: 'Exams', icon: '📝', path: '/exams', section: 'study' },
  { label: 'AI Assistant', icon: '🤖', path: '/ai', section: 'tools' },
  { label: 'Profile', icon: '👤', path: '/profile', section: 'tools' },
];

export default function Layout() {
  const { user, logout, theme, setTheme } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const currentPage = NAV_ITEMS.find(i => location.pathname === i.path);

  const sections = ['main', 'study', 'tools'];
  const sectionLabels = { main: 'Main', study: 'Study Tools', tools: 'Settings' };

  return (
    <div className="app-layout">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99 }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">📖</div>
          <div>
            <div className="brand-name">Smart Study</div>
            <div className="brand-subtitle">Planner</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {sections.map(section => (
            <div key={section}>
              <div className="nav-section-label">{sectionLabels[section]}</div>
              {NAV_ITEMS.filter(i => i.section === section).map(item => (
                <button
                  key={item.path}
                  className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
                  onClick={() => { navigate(item.path); setSidebarOpen(false); }}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>

        {/* User info at bottom */}
        <div style={{ padding: '1rem', borderTop: '1px solid var(--border)' }}>
          <div className="flex items-center gap-3 mb-3">
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 700, fontSize: '0.875rem', flexShrink: 0
            }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="text-sm font-semibold truncate">{user?.name}</div>
              <div className="text-xs text-muted truncate">{user?.email}</div>
            </div>
          </div>
          <button className="btn btn-secondary btn-sm btn-full" onClick={handleLogout}>
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="main-content">
        <header className="topbar">
          <div className="flex items-center gap-3">
            <button
              className="btn btn-ghost btn-icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{ display: 'none' }}
              id="menu-toggle"
            >
              ☰
            </button>
            <h1 className="topbar-title">{currentPage?.label || 'Dashboard'}</h1>
          </div>

          <div className="topbar-actions">
            <button
              className="btn btn-ghost btn-icon"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              title="Toggle theme"
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer'
            }}
              onClick={() => navigate('/profile')}
            >
              {user?.name?.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="page-content animate-fade">
          <Outlet />
        </main>
      </div>

      <style>{`
        @media (max-width: 768px) {
          #menu-toggle { display: flex !important; }
        }
      `}</style>
    </div>
  );
}
