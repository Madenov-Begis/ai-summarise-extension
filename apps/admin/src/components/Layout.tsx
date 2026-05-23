import { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { clearAdminSecret } from '../api';

export function Layout({ children }: { children: ReactNode }) {
  const handleLogout = () => {
    clearAdminSecret();
    window.location.reload();
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <span className="sidebar-logo">✨</span>
          <span className="sidebar-title">AI Companion</span>
          <span className="sidebar-badge">Admin</span>
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span>📊</span> Dashboard
          </NavLink>
          <NavLink to="/users" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span>👥</span> Users
          </NavLink>
          <NavLink to="/analytics" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span>📈</span> Analytics
          </NavLink>
        </nav>

        <button className="nav-link logout-link" onClick={handleLogout}>
          <span>↪</span> Logout
        </button>
      </aside>

      <main className="main-content">
        {children}
      </main>
    </div>
  );
}
