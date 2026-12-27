import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { SAMPLE_STUDENTS } from '../02-components-jsx/sampleStudents.js';
import { Welcome } from '../01-project-setup/Welcome.jsx';
import { IconEye, IconEyeOff } from '../src/components/PortalIcons.jsx';
import { formatAdvisorRole, useAuth } from './AuthContext.jsx';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function HomePage() {
  return <Welcome />;
}

export function StudentPage() {
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <section className="card">
      <h2 style={{ marginTop: 0 }}>Advisor Session &amp; Access Control</h2>
      <p>
        Session Status:{' '}
        <strong>{isAuthenticated ? `Signed in as ${user?.fullName || user?.email}` : 'Not signed in'}</strong>
      </p>
      <div className="btn-row">
        {!isAuthenticated ? (
          <Link className="btn" to="/login">Sign In to Advisor Workspace</Link>
        ) : (
          <button type="button" className="btn btn-secondary" onClick={logout}>Sign Out</button>
        )}
        <Link className="btn btn-secondary" to="/">Open Advisor Dashboard</Link>
      </div>
    </section>
  );
}

export function LoginPage() {
  const { isAuthenticated, loadingSession, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState('Computer Science');

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const target = location.state?.from && location.state.from !== '/login' ? location.state.from : '/dashboard';
  const signedOutBanner = Boolean(location.state?.signedOut);

  useEffect(() => {
    if (!loadingSession && isAuthenticated) {
      navigate(target, { replace: true });
    }
  }, [loadingSession, isAuthenticated, navigate, target]);

  const validate = () => {
    const errs = {};
    if (mode === 'register') {
      if (!fullName.trim() || fullName.trim().length < 2) {
        errs.fullName = 'Enter your full advisor name (min 2 characters).';
      }
      if (!department.trim()) {
        errs.department = 'Department is required.';
      }
    }
    if (!email.trim() || !EMAIL_PATTERN.test(email.trim())) {
      errs.email = 'Enter a valid institutional email address.';
    }
    const minLen = mode === 'register' ? 8 : 6;
    if (!password || password.length < minLen) {
      errs.password = `Password must be at least ${minLen} characters.`;
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMessage('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (mode === 'register') {
        await register({
          fullName: fullName.trim(),
          email: email.trim(),
          department: department.trim(),
          password
        });
      } else {
        await login({
          email: email.trim(),
          password,
          rememberMe
        });
      }
      navigate(target, { replace: true });
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message ||
          err.message ||
          'Authentication service unavailable or credentials invalid.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brand-header">
          <img src="/studenthub-badge.svg" alt="StudentHub" width="42" height="42" />
          <div>
            <h1 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 700, color: 'var(--ink)' }}>StudentHub</h1>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
              Academic Administration &amp; Advisor Portal
            </p>
          </div>
        </div>

        <div className="auth-mode-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signin'}
            className={`auth-tab${mode === 'signin' ? ' is-active' : ''}`}
            onClick={() => {
              setMode('signin');
              setFieldErrors({});
              setErrorMessage('');
            }}
          >
            Advisor Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={`auth-tab${mode === 'register' ? ' is-active' : ''}`}
            onClick={() => {
              setMode('register');
              setFieldErrors({});
              setErrorMessage('');
            }}
          >
            Create Advisor Account
          </button>
        </div>

        {signedOutBanner && (
          <div className="status-banner status-success" role="status">
            <span>You have been signed out securely. Sign in again to access the advisor workspace.</span>
          </div>
        )}

        {errorMessage && (
          <div className="status-banner status-error" role="alert">
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {mode === 'register' && (
            <>
              <div className="form-group">
                <label htmlFor="auth-fullname">Advisor Full Name *</label>
                <input
                  id="auth-fullname"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Dr. Ananya Kulkarni"
                  required
                />
                {fieldErrors.fullName && <p className="error-text">{fieldErrors.fullName}</p>}
              </div>

              <div className="form-group">
                <label htmlFor="auth-dept">Department *</label>
                <select
                  id="auth-dept"
                  name="department"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                >
                  <option value="Computer Science">Computer Science</option>
                  <option value="Information Technology">Information Technology</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Mechanical">Mechanical</option>
                  <option value="Academic Administration">Academic Administration</option>
                </select>
                {fieldErrors.department && <p className="error-text">{fieldErrors.department}</p>}
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="auth-email">Institutional Email *</label>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="advisor@studenthub.edu"
              required
            />
            {fieldErrors.email && <p className="error-text">{fieldErrors.email}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="auth-password">Password *</label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <input
                id="auth-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'register' ? 'At least 8 characters' : 'Enter your password'}
                style={{ width: '100%', paddingRight: '3rem' }}
                required
              />
              <button
                type="button"
                className="icon-btn"
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                style={{
                  position: 'absolute',
                  right: '0.3rem',
                  minHeight: '32px',
                  minWidth: '32px',
                  padding: '0.2rem 0.45rem',
                  border: 'none',
                  background: 'transparent'
                }}
              >
                {showPassword ? <IconEyeOff /> : <IconEye />}
              </button>
            </div>
            {fieldErrors.password && <p className="error-text">{fieldErrors.password}</p>}
          </div>

          {mode === 'signin' && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.86rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                Keep me signed in for 7 days
              </label>
            </div>
          )}

          <button type="submit" className="btn" style={{ width: '100%' }} disabled={submitting}>
            {submitting
              ? mode === 'register'
                ? 'Creating Account...'
                : 'Signing In...'
              : mode === 'register'
                ? 'Create Advisor Account'
                : 'Sign In to Workspace'}
          </button>
        </form>

        <div style={{ marginTop: '1rem', textAlign: 'center', borderTop: '1px solid var(--border)', paddingTop: '0.9rem' }}>
          <Link to="/" style={{ fontSize: '0.86rem', textDecoration: 'none', fontWeight: 500 }}>
            &larr; Back to StudentHub Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export function StudentDashboardPage() {
  const { user, logout } = useAuth();

  return (
    <section aria-labelledby="advisor-workspace-title">
      <div className="page-header">
        <div>
          <h2 id="advisor-workspace-title" className="page-title">Advisor Cohort Summary</h2>
          <p className="page-subtitle">
            {user?.fullName} ({formatAdvisorRole(user?.role)}) — {user?.department}
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={logout}>
          Sign Out
        </button>
      </div>

      <article className="card">
        <h3 className="card-title" style={{ marginBottom: '0.85rem' }}>Advisee Watchlist</h3>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th scope="col">Student</th>
                <th scope="col">Department</th>
                <th scope="col">Marks</th>
              </tr>
            </thead>
            <tbody>
              {SAMPLE_STUDENTS.map((s) => (
                <tr key={s.studentId}>
                  <th scope="row">{s.studentName}</th>
                  <td>{s.department}</td>
                  <td className="num-cell">
                    <span className={`badge ${s.marks >= 85 ? 'badge-pass' : ''}`}>{s.marks}%</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
}

export function CoursesPage() {
  const courses = [
    { code: 'CS301', title: 'Spring Boot & Microservices', instructor: 'Dr. R. Deshpande', credits: 4 },
    { code: 'CS302', title: 'Modern Frontend Engineering', instructor: 'Prof. S. Menon', credits: 3 },
    { code: 'IT305', title: 'Enterprise TypeScript Systems', instructor: 'Prof. A. Verma', credits: 4 }
  ];

  return (
    <section className="card">
      <h2 style={{ marginTop: 0 }}>StudentHub Course Catalog</h2>
      <div className="table-wrapper" role="region" aria-label="Course catalog" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th scope="col">Code</th>
              <th scope="col">Course Title</th>
              <th scope="col">Instructor</th>
              <th scope="col">Credits</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((c) => (
              <tr key={c.code}>
                <th scope="row">{c.code}</th>
                <td>{c.title}</td>
                <td>{c.instructor}</td>
                <td>{c.credits}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function AboutPage() {
  return (
    <section className="card">
      <h2 style={{ marginTop: 0 }}>About StudentHub</h2>
      <p style={{ marginBottom: 0 }}>
        StudentHub is a unified academic administration portal built to streamline student directories, course catalogs,
        departmental oversight, and performance reporting.
      </p>
    </section>
  );
}
