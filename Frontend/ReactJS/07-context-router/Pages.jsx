import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Welcome } from '../01-project-setup/Welcome.jsx';
import { SAMPLE_STUDENTS } from '../02-components-jsx/sampleStudents.js';
import { useAuth } from './AuthContext.jsx';

export function HomePage() {
  return (
    <div>
      <Welcome />
      <section className="card">
        <h3 style={{ marginTop: 0 }}>Syllabus Modules Quick Links</h3>
        <div className="btn-row">
          <Link className="btn" to="/components">Module 2: JSX</Link>
          <Link className="btn btn-secondary" to="/props-state">Module 3: State</Link>
          <Link className="btn btn-secondary" to="/events-lifecycle">Module 4: Refs &amp; Lifecycle</Link>
          <Link className="btn btn-secondary" to="/forms">Module 5: Forms</Link>
          <Link className="btn btn-secondary" to="/hoc-render-props">Module 6: HOC &amp; Render Props</Link>
          <Link className="btn btn-secondary" to="/dashboard">Module 7: Protected Dashboard</Link>
          <Link className="btn btn-secondary" to="/nested-students">Module 8: Nested Routing</Link>
          <Link className="btn" to="/api-students">Module 9: Spring Boot REST API</Link>
        </div>
      </section>
    </div>
  );
}

export function StudentPage() {
  const { isAuthenticated, user, login, logout } = useAuth();

  return (
    <section className="card">
      <h2 style={{ marginTop: 0 }}>Module 7: Context API &amp; Protected Student Routes</h2>
      <p>
        Auth Status: <strong>{isAuthenticated ? `Signed in as ${user.username}` : 'Guest (Not signed in)'}</strong>
      </p>
      <div className="btn-row">
        {!isAuthenticated ? (
          <button type="button" className="btn" onClick={() => login('aarav.kulkarni')}>
            Sign In to Access Protected Dashboard
          </button>
        ) : (
          <button type="button" className="btn btn-secondary" onClick={logout}>
            Sign Out
          </button>
        )}
        <Link className="btn btn-secondary" to="/dashboard">Open Protected Student Dashboard</Link>
      </div>
    </section>
  );
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState('aarav.kulkarni');

  const target = location.state?.from || '/dashboard';

  const handleSubmit = (e) => {
    e.preventDefault();
    login(username.trim() || 'student');
    navigate(target, { replace: true });
  };

  return (
    <section className="card" style={{ maxWidth: '460px' }}>
      <h2 style={{ marginTop: 0 }}>StudentHub Sign In</h2>
      <p>Sign in via `AuthContext` to access protected student routes (`{target}`).</p>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="login-username">Student Username</label>
          <input
            id="login-username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn">Sign In</button>
      </form>
    </section>
  );
}

export function StudentDashboardPage() {
  const { user, logout } = useAuth();

  return (
    <section className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <h2 style={{ margin: 0 }}>Protected Student Dashboard</h2>
        <button type="button" className="btn btn-secondary" onClick={logout}>Sign Out ({user?.username})</button>
      </div>
      <p>This route is guarded by `ProtectedRoute` + `AuthContext`.</p>
      <ul>
        {SAMPLE_STUDENTS.map((s) => (
          <li key={s.studentId}>{s.studentName} ({s.department}) — {s.marks}%</li>
        ))}
      </ul>
    </section>
  );
}

export function CoursesPage() {
  const courses = [
    { code: 'CS301', title: 'Spring Boot & Microservices', instructor: 'Dr. R. Deshpande', credits: 4 },
    { code: 'CS302', title: 'ReactJS & Modern Frontend', instructor: 'Prof. S. Menon', credits: 3 },
    { code: 'IT305', title: 'Angular & TypeScript Engineering', instructor: 'Prof. A. Verma', credits: 4 }
  ];

  return (
    <section className="card">
      <h2 style={{ marginTop: 0 }}>StudentHub Course Catalog</h2>
      <div className="table-wrapper" role="region" aria-label="Course catalog" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>Code</th>
              <th>Course Title</th>
              <th>Instructor</th>
              <th>Credits</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((c) => (
              <tr key={c.code}>
                <th>{c.code}</th>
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
      <p>
        Built as the ReactJS frontend for the Wipro TalentNext Full-Stack Hands-on Lab Assignment, matching the
        StudentHub Spring Boot REST API and microservices domain.
      </p>
    </section>
  );
}
