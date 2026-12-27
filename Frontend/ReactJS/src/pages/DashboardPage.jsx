import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatAdvisorRole, useAuth } from '../../07-context-router/AuthContext.jsx';
import { courseApi, marksApi, studentApi } from '../../09-rest-api-integration/studentApi.js';
import { AnalyticsCharts } from '../components/AnalyticsCharts.jsx';

export function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedTier, setSelectedTier] = useState('all');
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const liveDateTime = useMemo(
    () =>
      new Intl.DateTimeFormat('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit'
      }).format(now),
    [now]
  );

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    const [studentsRes, coursesRes, marksRes] = await Promise.allSettled([
      studentApi.getAll(),
      courseApi.getAll(),
      marksApi.getAll()
    ]);

    const errors = [];
    if (studentsRes.status === 'fulfilled' && Array.isArray(studentsRes.value)) {
      setStudents(studentsRes.value);
    } else {
      setStudents([]);
      errors.push('Student records');
    }

    if (coursesRes.status === 'fulfilled' && Array.isArray(coursesRes.value)) {
      setCourses(coursesRes.value);
    } else {
      setCourses([]);
      errors.push('Course catalog');
    }

    if (marksRes.status === 'fulfilled' && Array.isArray(marksRes.value)) {
      setMarks(marksRes.value);
    } else {
      setMarks([]);
      errors.push('Enrollment grades');
    }

    if (errors.length === 3) {
      setErrorMessage('Unable to load academic dashboard metrics. Verify backend services and retry.');
    } else if (errors.length > 0) {
      setErrorMessage(`Partial data loaded: ${errors.join(', ')} could not be retrieved right now.`);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const metrics = useMemo(() => {
    const deptSet = new Set();
    students.forEach((s) => {
      if (s.department) deptSet.add(s.department);
    });
    courses.forEach((c) => {
      if (c.department) deptSet.add(c.department);
    });

    const averageMarks =
      students.length > 0
        ? (students.reduce((sum, s) => sum + Number(s.marks || 0), 0) / students.length).toFixed(1)
        : null;

    const attentionCount = students.filter((s) => Number(s.marks) < 40).length;

    const deptCounts = new Map();
    students.forEach((s) => {
      const dept = s.department || 'Unassigned';
      const current = deptCounts.get(dept) || { name: dept, count: 0, totalMarks: 0 };
      current.count += 1;
      current.totalMarks += Number(s.marks || 0);
      deptCounts.set(dept, current);
    });

    const departmentBreakdown = Array.from(deptCounts.values())
      .map((item) => ({
        ...item,
        avg: (item.totalMarks / item.count).toFixed(1),
        share: students.length > 0 ? Math.round((item.count / students.length) * 100) : 0
      }))
      .sort((a, b) => b.count - a.count);

    const courseEnrollmentMap = new Map();
    marks.forEach((m) => {
      const current = courseEnrollmentMap.get(m.courseId) || { count: 0, totalScore: 0 };
      current.count += 1;
      current.totalScore += Number(m.score || 0);
      courseEnrollmentMap.set(m.courseId, current);
    });

    const courseOverview = courses.map((course) => {
      const stat = courseEnrollmentMap.get(course.courseId);
      return {
        ...course,
        enrolledCount: stat ? stat.count : 0,
        avgScore: stat ? (stat.totalScore / stat.count).toFixed(1) : null
      };
    });

    const filteredCohort = students.filter((s) => {
      const score = Number(s.marks);
      if (selectedTier === 'distinction') return score >= 85;
      if (selectedTier === 'proficient') return score >= 60 && score < 85;
      if (selectedTier === 'pass') return score >= 40 && score < 60;
      if (selectedTier === 'attention') return score < 40;
      return true;
    });

    const recentStudents = [...filteredCohort]
      .sort((a, b) => Number(b.studentId || 0) - Number(a.studentId || 0))
      .slice(0, 6);

    const topPerformers = [...students]
      .sort((a, b) => Number(b.marks || 0) - Number(a.marks || 0))
      .slice(0, 4);

    return {
      totalStudents: students.length,
      totalCourses: courses.length,
      totalDepartments: deptSet.size,
      activeEnrollments: marks.length,
      averageMarks,
      attentionCount,
      departmentBreakdown,
      courseOverview,
      recentStudents,
      topPerformers
    };
  }, [students, courses, marks, selectedTier]);

  return (
    <section aria-labelledby="dashboard-heading">
      <div className="page-header">
        <div>
          <p style={{ margin: '0 0 0.2rem', fontSize: '0.82rem', fontWeight: 600, color: 'var(--accent)' }}>
            <time dateTime={now.toISOString()}>{liveDateTime}</time>
            {user ? ` · ${formatAdvisorRole(user.role)}` : ' · StudentHub Academic Portal'}
          </p>
          <h2 id="dashboard-heading" className="page-title">
            {user?.fullName ? `Welcome back, ${user.fullName}` : 'StudentHub Academic Overview'}
          </h2>
          <p className="page-subtitle">
            {user?.department ? `${user.department} — ` : ''}Live overview of student registrations, courses, and academic standing.
          </p>
        </div>
        <div className="btn-row">
          <button type="button" className="btn btn-secondary" onClick={loadDashboard} disabled={loading}>
            {loading ? 'Refreshing...' : 'Refresh Data'}
          </button>
          <Link to="/enrollments" className="btn btn-secondary">Record Grade</Link>
          <Link to="/api-students" className="btn">Manage Students</Link>
        </div>
      </div>

      {errorMessage && (
        <div className="status-banner status-error" role="alert">
          <span>{errorMessage}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={loadDashboard}>Retry</button>
        </div>
      )}

      {loading ? (
        <div className="kpi-grid" aria-label="Loading metrics">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div key={item} className="kpi-card">
              <div className="skeleton-line" style={{ width: '48%' }} />
              <div className="skeleton-line" style={{ width: '35%', height: '28px' }} />
            </div>
          ))}
        </div>
      ) : (
        <div className="kpi-grid">
          <article className="kpi-card">
            <span className="kpi-label">Total Students</span>
            <span className="kpi-value">{metrics.totalStudents}</span>
            <span className="kpi-meta">Registered active records</span>
          </article>
          <article className="kpi-card">
            <span className="kpi-label">Active Courses</span>
            <span className="kpi-value">{metrics.totalCourses}</span>
            <span className="kpi-meta">Catalog course offerings</span>
          </article>
          <article className="kpi-card">
            <span className="kpi-label">Departments</span>
            <span className="kpi-value">{metrics.totalDepartments}</span>
            <span className="kpi-meta">Represented across campus</span>
          </article>
          <article className="kpi-card">
            <span className="kpi-label">Total Enrollments</span>
            <span className="kpi-value">{metrics.activeEnrollments}</span>
            <span className="kpi-meta">Graded course records</span>
          </article>
          <article className="kpi-card">
            <span className="kpi-label">Average Marks</span>
            <span className="kpi-value">{metrics.averageMarks != null ? `${metrics.averageMarks}%` : '—'}</span>
            <span className="kpi-meta">Calculated from student scores</span>
          </article>
          <article className="kpi-card" style={metrics.attentionCount > 0 ? { borderColor: '#fca5a5' } : undefined}>
            <span className="kpi-label">Students Requiring Attention</span>
            <span className="kpi-value" style={metrics.attentionCount > 0 ? { color: 'var(--danger)' } : undefined}>
              {metrics.attentionCount}
            </span>
            <span className="kpi-meta">Below 40% pass threshold</span>
          </article>
        </div>
      )}

      <AnalyticsCharts
        departmentBreakdown={metrics.departmentBreakdown}
        courseOverview={metrics.courseOverview}
        students={students}
        selectedTier={selectedTier}
        onSelectTier={setSelectedTier}
        onSelectDepartment={(deptName) => navigate(`/api-students?department=${encodeURIComponent(deptName)}`)}
      />

      <div className="two-col-grid">
        <article className="card" style={{ marginBottom: 0 }}>
          <div className="card-header">
            <h3 className="card-title">
              {selectedTier === 'all' ? 'Recent Student Registrations' : `Filtered Cohort (${selectedTier})`}
            </h3>
            <Link to="/api-students" className="btn btn-secondary btn-sm">Open Directory</Link>
          </div>
          {loading ? (
            <p>Loading recent student records...</p>
          ) : metrics.recentStudents.length === 0 ? (
            <div className="empty-state" style={{ padding: '1.5rem 1rem' }}>
              <p style={{ margin: 0 }}>No students match the selected standing tier.</p>
            </div>
          ) : (
            <div className="table-wrapper" role="region" aria-label="Recent student registrations" tabIndex={0}>
              <table style={{ minWidth: '420px' }}>
                <thead>
                  <tr>
                    <th scope="col">Student</th>
                    <th scope="col">Department</th>
                    <th scope="col">Marks</th>
                  </tr>
                </thead>
                <tbody>
                  {metrics.recentStudents.map((student) => {
                    const score = Number(student.marks);
                    return (
                      <tr key={student.studentId}>
                        <th scope="row">
                          <Link to={`/api-students/${student.studentId}`} style={{ textDecoration: 'none', color: 'var(--ink)' }}>
                            {student.studentName}
                          </Link>
                          <div style={{ fontSize: '0.78rem', fontWeight: 400, color: 'var(--ink-subtle)' }}>
                            {student.email}
                          </div>
                        </th>
                        <td>{student.department}</td>
                        <td className="num-cell">
                          <span className={`badge ${score >= 85 ? 'badge-pass' : score >= 40 ? '' : 'badge-fail'}`}>
                            {student.marks}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </article>

        <article className="card" style={{ marginBottom: 0 }}>
          <div className="card-header">
            <h3 className="card-title">Top-Performing Students</h3>
            <Link to="/performance" className="btn btn-secondary btn-sm">Performance View</Link>
          </div>
          {loading ? (
            <p>Loading academic standings...</p>
          ) : metrics.topPerformers.length === 0 ? (
            <div className="empty-state" style={{ padding: '1.5rem 1rem' }}>
              <p style={{ margin: 0 }}>No student performance records available.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {metrics.topPerformers.map((student, idx) => (
                <Link
                  key={student.studentId}
                  to={`/api-students/${student.studentId}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    padding: '0.7rem 0.85rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border)',
                    textDecoration: 'none',
                    color: 'var(--ink)',
                    background: 'var(--surface-subtle)'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>
                      #{idx + 1} {student.studentName}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--ink-subtle)' }}>
                      {student.department}
                    </div>
                  </div>
                  <span className="badge badge-pass">{student.marks}%</span>
                </Link>
              ))}
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
