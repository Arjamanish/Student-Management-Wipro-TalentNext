import React, { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../07-context-router/AuthContext.jsx';
import {
  IconClose,
  IconCourses,
  IconDashboard,
  IconDepartments,
  IconEnrollments,
  IconPerformance,
  IconReports,
  IconSettings,
  IconStudents
} from './PortalIcons.jsx';

const ACADEMIC_NAV = [
  { to: '/', label: 'Dashboard', icon: IconDashboard, end: true },
  { to: '/api-students', label: 'Students', icon: IconStudents },
  { to: '/courses', label: 'Courses', icon: IconCourses },
  { to: '/departments', label: 'Departments', icon: IconDepartments },
  { to: '/enrollments', label: 'Enrollments', icon: IconEnrollments },
  { to: '/performance', label: 'Academic Performance', icon: IconPerformance },
  { to: '/reports', label: 'Reports', icon: IconReports }
];

export function SidebarNav({ isOpen, onClose }) {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <>
      <div
        className={`drawer-backdrop${isOpen ? ' is-open' : ''}`}
        aria-hidden="true"
        onClick={onClose}
      />
      <aside
        id="portal-sidebar"
        className={`portal-sidebar${isOpen ? ' is-open' : ''}`}
        aria-label="Workspace"
      >
        <div className="sidebar-brand" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
            <img src="/studenthub-badge.svg" alt="" width="34" height="34" aria-hidden="true" />
            <div>
              <p className="sidebar-brand-title">StudentHub</p>
              <p className="sidebar-brand-sub">Academic Portal</p>
            </div>
          </div>
          {isOpen && (
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={onClose}
              aria-label="Close navigation menu"
              style={{ background: '#1e293b', color: '#f8fafc', borderColor: '#334155' }}
            >
              <IconClose />
            </button>
          )}
        </div>

        <nav className="sidebar-nav" aria-label="Primary">
          <div className="sidebar-section-label">StudentHub Portal</div>
          {ACADEMIC_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
              >
                <Icon />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <div className="sidebar-section-label" style={{ marginTop: '0.75rem' }}>Advisor Access</div>
          <NavLink
            to="/dashboard"
            onClick={onClose}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
          >
            <IconPerformance />
            <span>Advisor Workspace</span>
          </NavLink>
          {isAuthenticated ? (
            <NavLink
              to="/settings"
              onClick={onClose}
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            >
              <IconSettings />
              <span>Account Settings</span>
            </NavLink>
          ) : (
            <NavLink
              to="/login"
              onClick={onClose}
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            >
              <IconSettings />
              <span>Advisors Login</span>
            </NavLink>
          )}
        </nav>

        <div className="sidebar-footer">
          Academic Year 2026–27
        </div>
      </aside>
    </>
  );
}
