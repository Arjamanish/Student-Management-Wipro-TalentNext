import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatAdvisorRole, useAuth } from '../07-context-router/AuthContext.jsx';
import { courseApi, marksApi, studentApi } from '../09-rest-api-integration/studentApi.js';
import { IconBell, IconMenu } from '../src/components/PortalIcons.jsx';

function getInitials(fullName = '') {
  const parts = String(fullName).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Header({
  title = 'StudentHub',
  subtitle = 'Academic Records & Enrollment Management',
  menuOpen = false,
  onMenuToggle
}) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const logoutDialogRef = useRef(null);

  const [liveSummary, setLiveSummary] = useState({
    students: null,
    courses: null,
    marks: null,
    attentionCount: 0
  });

  useEffect(() => {
    let active = true;
    Promise.allSettled([studentApi.getAll(), courseApi.getAll(), marksApi.getAll()]).then((results) => {
      if (!active) return;
      const students = results[0].status === 'fulfilled' && Array.isArray(results[0].value) ? results[0].value : null;
      const courses = results[1].status === 'fulfilled' && Array.isArray(results[1].value) ? results[1].value : null;
      const marks = results[2].status === 'fulfilled' && Array.isArray(results[2].value) ? results[2].value : null;
      setLiveSummary({
        students: students ? students.length : null,
        courses: courses ? courses.length : null,
        marks: marks ? marks.length : null,
        attentionCount: students ? students.filter((s) => Number(s.marks) < 40).length : 0
      });
    });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const notificationCount = [liveSummary.students, liveSummary.courses, liveSummary.marks].filter((v) => v != null).length;

  const openLogoutConfirm = () => {
    setAccountMenuOpen(false);
    const dlg = logoutDialogRef.current;
    if (dlg && typeof dlg.showModal === 'function') {
      if (!dlg.open) dlg.showModal();
    } else if (dlg) {
      dlg.setAttribute('open', '');
    }
  };

  const closeLogoutConfirm = () => {
    const dlg = logoutDialogRef.current;
    if (dlg && typeof dlg.close === 'function') {
      if (dlg.open) dlg.close();
    } else if (dlg) {
      dlg.removeAttribute('open');
    }
  };

  const confirmSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    await logout();
    setSigningOut(false);
    closeLogoutConfirm();
    navigate('/', { replace: true });
  };

  return (
    <header className="portal-topbar">
      <div className="topbar-left">
        {onMenuToggle && (
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={onMenuToggle}
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            aria-controls="portal-sidebar"
          >
            <IconMenu />
          </button>
        )}
        <div className="topbar-title-group">
          <h1 className="topbar-page-title">{title}</h1>
          <p className="topbar-page-sub">{subtitle}</p>
        </div>
      </div>

      <div className="topbar-actions">
        <button
          type="button"
          className="icon-btn"
          aria-expanded={notifOpen}
          aria-controls="topbar-notifications"
          onClick={() => {
            setNotifOpen((prev) => !prev);
            setAccountMenuOpen(false);
          }}
        >
          <IconBell />
          <span className="visually-hidden">Academic notifications</span>
          {notificationCount > 0 && <span className="notification-dot">{notificationCount}</span>}
        </button>

        {notifOpen && (
          <div id="topbar-notifications" className="notifications-panel" role="region" aria-label="Portal updates">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <strong style={{ fontSize: '0.88rem' }}>Advisor Alerts</strong>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setNotifOpen(false)}>
                Close
              </button>
            </div>
            <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
              <li>
                {liveSummary.students != null
                  ? `${liveSummary.students} enrolled student record(s) active.`
                  : 'Student directory unavailable.'}
              </li>
              <li>
                {liveSummary.attentionCount > 0
                  ? `${liveSummary.attentionCount} student(s) currently below 40% pass threshold.`
                  : 'All evaluated students are above the 40% pass threshold.'}
              </li>
              <li>
                {liveSummary.courses != null
                  ? `${liveSummary.courses} catalog courses & ${liveSummary.marks ?? 0} grade entries.`
                  : 'Course & enrollment catalog unavailable.'}
              </li>
            </ul>
          </div>
        )}

        {isAuthenticated ? (
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              className="profile-pill"
              aria-expanded={accountMenuOpen}
              aria-controls="advisor-account-menu"
              onClick={() => {
                setAccountMenuOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              style={{ cursor: 'pointer' }}
            >
              <span className="profile-avatar" aria-hidden="true">
                {getInitials(user?.fullName || user?.email)}
              </span>
              <span className="profile-pill-meta">
                <strong style={{ fontSize: '0.83rem' }}>{user?.fullName || user?.email}</strong>
                <span style={{ fontSize: '0.72rem', color: 'var(--ink-subtle)' }}>{formatAdvisorRole(user?.role)}</span>
              </span>
            </button>

            {accountMenuOpen && (
              <div id="advisor-account-menu" className="notifications-panel" role="region" aria-label="Advisor account menu">
                <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.6rem', marginBottom: '0.6rem' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{user?.fullName}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>{user?.email}</div>
                  <div style={{ marginTop: '0.35rem', display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                    <span className="badge">{formatAdvisorRole(user?.role)}</span>
                    {user?.department && <span className="badge badge-neutral">{user.department}</span>}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <Link
                    to="/dashboard"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setAccountMenuOpen(false)}
                    style={{ justifyContent: 'flex-start' }}
                  >
                    Advisor Workspace
                  </Link>
                  <Link
                    to="/settings"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setAccountMenuOpen(false)}
                    style={{ justifyContent: 'flex-start' }}
                  >
                    Account Settings
                  </Link>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={openLogoutConfirm}
                    style={{ justifyContent: 'flex-start' }}
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <Link to="/login" className="btn btn-sm">
            Advisors Login
          </Link>
        )}
      </div>

      <dialog ref={logoutDialogRef} className="portal-dialog" aria-labelledby="logout-confirm-title">
        <div className="dialog-header">
          <h1 id="logout-confirm-title" className="dialog-title">Sign Out of Advisor Workspace?</h1>
        </div>
        <div className="dialog-body">
          <p style={{ margin: 0 }}>
            Ending your session as <strong>{user?.fullName || user?.email}</strong> will revoke your active advisor session token and return you to the sign-in screen.
          </p>
        </div>
        <div className="dialog-footer">
          <button type="button" className="btn btn-secondary" autoFocus onClick={closeLogoutConfirm}>
            Stay Signed In
          </button>
          <button type="button" className="btn btn-danger" disabled={signingOut} onClick={confirmSignOut}>
            {signingOut ? 'Signing Out...' : 'Confirm Sign Out'}
          </button>
        </div>
      </dialog>
    </header>
  );
}
