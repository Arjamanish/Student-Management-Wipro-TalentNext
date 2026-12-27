import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { courseApi, marksApi, studentApi } from '../../09-rest-api-integration/studentApi.js';

export function ReportsPage() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  // Report filters
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [gradeBand, setGradeBand] = useState('ALL');

  // Cohort grade simulator
  const [scores, setScores] = useState({ core: '85', lab: '90', project: '88' });

  const loadReportsData = useCallback(async () => {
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
      setErrorMessage('Unable to retrieve student standings for reporting.');
    }

    setCourses(cRes.status === 'fulfilled' && Array.isArray(cRes.value) ? cRes.value : []);
    setMarks(mRes.status === 'fulfilled' && Array.isArray(mRes.value) ? mRes.value : []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadReportsData();
  }, [loadReportsData]);

  const departments = useMemo(
    () => Array.from(new Set(students.map((s) => s.department).filter(Boolean))).sort(),
    [students]
  );

  const filteredStudents = useMemo(() => {
    return students
      .filter((s) => deptFilter === 'ALL' || s.department === deptFilter)
      .filter((s) => {
        const m = Number(s.marks);
        if (gradeBand === 'DISTINCTION') return m >= 85;
        if (gradeBand === 'PASS') return m >= 40 && m < 85;
        if (gradeBand === 'REVIEW') return m < 40;
        return true;
      })
      .sort((a, b) => Number(b.marks || 0) - Number(a.marks || 0));
  }, [students, deptFilter, gradeBand]);

  const standingSummary = useMemo(() => {
    const distinction = filteredStudents.filter((s) => Number(s.marks) >= 85).length;
    const pass = filteredStudents.filter((s) => Number(s.marks) >= 40 && Number(s.marks) < 85).length;
    const review = filteredStudents.filter((s) => Number(s.marks) < 40).length;
    const avg = filteredStudents.length
      ? (filteredStudents.reduce((acc, s) => acc + Number(s.marks || 0), 0) / filteredStudents.length).toFixed(1)
      : null;
    return { distinction, pass, review, avg, sorted: filteredStudents };
  }, [filteredStudents]);

  const coursePerformance = useMemo(() => {
    return courses
      .filter((c) => deptFilter === 'ALL' || c.department === deptFilter)
      .map((c) => {
        const rows = marks.filter((m) => Number(m.courseId) === Number(c.courseId));
        const avg = rows.length
          ? (rows.reduce((sum, r) => sum + Number(r.score || 0), 0) / rows.length).toFixed(1)
          : null;
        return { ...c, enrollments: rows.length, avg };
      });
  }, [courses, marks, deptFilter]);

  const simulated = useMemo(() => {
    const vals = [scores.core, scores.lab, scores.project].map((v) => Number(v) || 0);
    const total = vals.reduce((a, b) => a + b, 0);
    const avg = (total / 3).toFixed(1);
    const status = vals.every((v) => v >= 40) && Number(avg) >= 40 ? 'Pass' : 'Needs Review';
    return { total, avg, status };
  }, [scores]);

  const exportCsv = () => {
    if (!filteredStudents.length) return;
    const header = 'studentId,studentName,department,email,marks';
    const rows = filteredStudents.map(
      (s) => `${s.studentId},"${String(s.studentName).replace(/"/g, '""')}","${String(s.department).replace(/"/g, '""')}",${s.email},${s.marks}`
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'studenthub-academic-report.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section aria-labelledby="reports-heading">
      <div className="page-header">
        <div>
          <h2 id="reports-heading" className="page-title">Academic Reports</h2>
          <p className="page-subtitle">Filterable department and course standings, honor roll leaderboard, and CSV export.</p>
        </div>
        <button type="button" className="btn" onClick={exportCsv} disabled={!filteredStudents.length}>
          Export CSV ({filteredStudents.length})
        </button>
      </div>

      {errorMessage && (
        <div className="status-banner status-error" role="alert">
          <span>{errorMessage}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={loadReportsData}>Retry</button>
        </div>
      )}

      <article className="card">
        <div className="toolbar" style={{ marginBottom: 0 }}>
          <div className="toolbar-group">
            <label htmlFor="rep-dept" style={{ fontWeight: 600, fontSize: '0.86rem' }}>Department</label>
            <select id="rep-dept" value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
              <option value="ALL">All Departments</option>
              {departments.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div className="toolbar-group">
            <label htmlFor="rep-band" style={{ fontWeight: 600, fontSize: '0.86rem' }}>Grade Band</label>
            <select id="rep-band" value={gradeBand} onChange={(e) => setGradeBand(e.target.value)}>
              <option value="ALL">All Marks Ranges</option>
              <option value="DISTINCTION">Distinction (&ge; 85%)</option>
              <option value="PASS">Standard Pass (40–84.9%)</option>
              <option value="REVIEW">Below Pass Threshold (&lt; 40%)</option>
            </select>
          </div>
        </div>
      </article>

      <div className="kpi-grid">
        <article className="kpi-card">
          <span className="kpi-label">Filtered Average Marks</span>
          <span className="kpi-value">{loading ? '—' : standingSummary.avg != null ? `${standingSummary.avg}%` : '—'}</span>
          <span className="kpi-meta">{filteredStudents.length} matching student(s)</span>
        </article>
        <article className="kpi-card">
          <span className="kpi-label">Honors / Distinction (&ge; 85%)</span>
          <span className="kpi-value">{loading ? '—' : standingSummary.distinction}</span>
          <span className="kpi-meta">High academic achievement tier</span>
        </article>
        <article className="kpi-card">
          <span className="kpi-label">Standard Standing (40–84.9%)</span>
          <span className="kpi-value">{loading ? '—' : standingSummary.pass}</span>
          <span className="kpi-meta">Meeting course progression criteria</span>
        </article>
        <article className="kpi-card">
          <span className="kpi-label">Academic Review (&lt; 40%)</span>
          <span className="kpi-value">{loading ? '—' : standingSummary.review}</span>
          <span className="kpi-meta">Recommended for advisor follow-up</span>
        </article>
      </div>

      <div className="two-col-grid">
        <article className="card" style={{ marginBottom: 0 }}>
          <h3 className="card-title" style={{ marginBottom: '0.9rem' }}>Cohort Leaderboard</h3>
          {loading ? (
            <p>Loading rankings...</p>
          ) : standingSummary.sorted.length === 0 ? (
            <div className="empty-state">
              <p style={{ margin: 0 }}>No student records match the selected filters.</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table style={{ minWidth: '380px' }}>
                <thead>
                  <tr>
                    <th scope="col">Rank</th>
                    <th scope="col">Student</th>
                    <th scope="col">Department</th>
                    <th scope="col">Marks</th>
                  </tr>
                </thead>
                <tbody>
                  {standingSummary.sorted.map((s, idx) => (
                    <tr key={s.studentId}>
                      <td className="num-cell">#{idx + 1}</td>
                      <th scope="row">
                        <Link to={`/api-students/${s.studentId}`} style={{ textDecoration: 'none', color: 'var(--ink)' }}>
                          {s.studentName}
                        </Link>
                      </th>
                      <td>{s.department}</td>
                      <td className="num-cell">
                        <span className={`badge ${Number(s.marks) >= 85 ? 'badge-pass' : Number(s.marks) >= 40 ? '' : 'badge-fail'}`}>
                          {s.marks}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>

        <article className="card" style={{ marginBottom: 0 }}>
          <h3 className="card-title" style={{ marginBottom: '0.9rem' }}>Course Performance Summary</h3>
          {loading ? (
            <p>Loading course summary...</p>
          ) : coursePerformance.length === 0 ? (
            <div className="empty-state">
              <p style={{ margin: 0 }}>No courses match the selected department.</p>
            </div>
          ) : (
            <div className="table-wrapper" style={{ marginBottom: '1.25rem' }}>
              <table style={{ minWidth: '340px' }}>
                <thead>
                  <tr>
                    <th scope="col">Course</th>
                    <th scope="col">Graded</th>
                    <th scope="col">Average</th>
                  </tr>
                </thead>
                <tbody>
                  {coursePerformance.map((c) => (
                    <tr key={c.courseId || c.courseCode}>
                      <th scope="row">{c.courseCode} — {c.courseTitle}</th>
                      <td className="num-cell">{c.enrollments}</td>
                      <td className="num-cell">
                        {c.avg != null ? <span className="badge badge-pass">{c.avg}%</span> : <span className="badge badge-neutral">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <h3 className="card-title" style={{ marginBottom: '0.75rem' }}>Assessment Average Simulator</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.6rem' }}>
            <div className="form-group">
              <label htmlFor="sim-core">Core</label>
              <input
                id="sim-core"
                type="number"
                min="0"
                max="100"
                value={scores.core}
                onChange={(e) => setScores((p) => ({ ...p, core: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label htmlFor="sim-lab">Lab</label>
              <input
                id="sim-lab"
                type="number"
                min="0"
                max="100"
                value={scores.lab}
                onChange={(e) => setScores((p) => ({ ...p, lab: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label htmlFor="sim-project">Project</label>
              <input
                id="sim-project"
                type="number"
                min="0"
                max="100"
                value={scores.project}
                onChange={(e) => setScores((p) => ({ ...p, project: e.target.value }))}
              />
            </div>
          </div>
          <div className="status-banner" style={{ background: 'var(--surface-subtle)', border: '1px solid var(--border)', marginBottom: 0 }}>
            <span>Total: <strong>{simulated.total}</strong> / 300 · Average: <strong>{simulated.avg}%</strong></span>
            <span className={`badge ${simulated.status === 'Pass' ? 'badge-pass' : 'badge-fail'}`}>{simulated.status}</span>
          </div>
        </article>
      </div>
    </section>
  );
}
