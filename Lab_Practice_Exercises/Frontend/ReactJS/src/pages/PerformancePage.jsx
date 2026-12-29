import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { courseApi, marksApi, studentApi } from '../../09-rest-api-integration/studentApi.js';

export function PerformancePage() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [marks, setMarks] = useState([]);
  const [minThreshold, setMinThreshold] = useState(40);
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const loadPerformance = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    const [sRes, cRes, mRes] = await Promise.allSettled([
      studentApi.getAll(),
      courseApi.getAll(),
      marksApi.getAll()
    ]);

    if (sRes.status === 'fulfilled' && Array.isArray(sRes.value)) {
      setStudents(sRes.value);
    } else {
      setStudents([]);
      setErrorMessage('Unable to load student academic performance data.');
    }

    setCourses(cRes.status === 'fulfilled' && Array.isArray(cRes.value) ? cRes.value : []);
    setMarks(mRes.status === 'fulfilled' && Array.isArray(mRes.value) ? mRes.value : []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadPerformance();
  }, [loadPerformance]);

  const departments = useMemo(
    () => Array.from(new Set(students.map((s) => s.department).filter(Boolean))).sort(),
    [students]
  );

  const filteredStudents = useMemo(() => {
    return students
      .filter((s) => deptFilter === 'ALL' || s.department === deptFilter)
      .sort((a, b) => Number(b.marks || 0) - Number(a.marks || 0));
  }, [students, deptFilter]);

  const belowThreshold = useMemo(
    () => filteredStudents.filter((s) => Number(s.marks) < minThreshold),
    [filteredStudents, minThreshold]
  );

  const honorsCohort = useMemo(
    () => filteredStudents.filter((s) => Number(s.marks) >= 85),
    [filteredStudents]
  );

  const courseStats = useMemo(() => {
    return courses.map((course) => {
      const entries = marks.filter((m) => Number(m.courseId) === Number(course.courseId));
      const avg = entries.length
        ? (entries.reduce((sum, e) => sum + Number(e.score || 0), 0) / entries.length).toFixed(1)
        : null;
      return { ...course, count: entries.length, avg };
    });
  }, [courses, marks]);

  return (
    <section aria-labelledby="performance-heading">
      <div className="page-header">
        <div>
          <h2 id="performance-heading" className="page-title">Academic Performance</h2>
          <p className="page-subtitle">Monitor honors cohorts, pass-threshold interventions, and course averages.</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={loadPerformance} disabled={loading}>
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {errorMessage && (
        <div className="status-banner status-error" role="alert">
          <span>{errorMessage}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={loadPerformance}>Retry</button>
        </div>
      )}

      <article className="card">
        <div className="toolbar">
          <div className="toolbar-group">
            <label htmlFor="perf-dept" style={{ fontWeight: 600, fontSize: '0.86rem' }}>Department</label>
            <select id="perf-dept" value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
              <option value="ALL">All Departments</option>
              {departments.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div className="toolbar-group">
            <label htmlFor="perf-threshold" style={{ fontWeight: 600, fontSize: '0.86rem' }}>
              Pass Threshold Alert (&lt; {minThreshold}%)
            </label>
            <input
              id="perf-threshold"
              type="range"
              min="30"
              max="75"
              step="5"
              value={minThreshold}
              onChange={(e) => setMinThreshold(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="kpi-grid" style={{ marginBottom: 0 }}>
          <div className="kpi-card">
            <span className="kpi-label">Evaluated Students</span>
            <span className="kpi-value">{loading ? '—' : filteredStudents.length}</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Honors (&ge; 85%)</span>
            <span className="kpi-value" style={{ color: 'var(--success)' }}>{loading ? '—' : honorsCohort.length}</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Below {minThreshold}% Threshold</span>
            <span className="kpi-value" style={belowThreshold.length > 0 ? { color: 'var(--danger)' } : undefined}>
              {loading ? '—' : belowThreshold.length}
            </span>
          </div>
        </div>
      </article>

      <div className="two-col-grid">
        <article className="card" style={{ marginBottom: 0 }}>
          <div className="card-header">
            <h3 className="card-title">Advisor Intervention Queue (&lt; {minThreshold}%)</h3>
          </div>
          {loading ? (
            <p>Loading threshold analysis...</p>
          ) : belowThreshold.length === 0 ? (
            <div className="empty-state" style={{ padding: '1.5rem 1rem' }}>
              <p style={{ margin: 0 }}>No students fall below {minThreshold}% in the selected filter.</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table style={{ minWidth: '380px' }}>
                <thead>
                  <tr>
                    <th scope="col">Student</th>
                    <th scope="col">Department</th>
                    <th scope="col">Marks</th>
                    <th scope="col">Profile</th>
                  </tr>
                </thead>
                <tbody>
                  {belowThreshold.map((s) => (
                    <tr key={s.studentId}>
                      <th scope="row">{s.studentName}</th>
                      <td>{s.department}</td>
                      <td className="num-cell"><span className="badge badge-fail">{s.marks}%</span></td>
                      <td>
                        <Link to={`/api-students/${s.studentId}`} className="btn btn-secondary btn-sm">Review</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>

        <article className="card" style={{ marginBottom: 0 }}>
          <div className="card-header">
            <h3 className="card-title">Course-Wise Average Performance</h3>
          </div>
          {loading ? (
            <p>Loading course averages...</p>
          ) : courseStats.length === 0 ? (
            <div className="empty-state" style={{ padding: '1.5rem 1rem' }}>
              <p style={{ margin: 0 }}>No courses available.</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table style={{ minWidth: '380px' }}>
                <thead>
                  <tr>
                    <th scope="col">Course</th>
                    <th scope="col">Department</th>
                    <th scope="col">Graded</th>
                    <th scope="col">Avg Score</th>
                  </tr>
                </thead>
                <tbody>
                  {courseStats.map((c) => (
                    <tr key={c.courseId || c.courseCode}>
                      <th scope="row">{c.courseCode} — {c.courseTitle}</th>
                      <td>{c.department}</td>
                      <td className="num-cell">{c.count}</td>
                      <td className="num-cell">
                        {c.avg != null ? (
                          <span className="badge badge-pass">{c.avg}%</span>
                        ) : (
                          <span className="badge badge-neutral">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
