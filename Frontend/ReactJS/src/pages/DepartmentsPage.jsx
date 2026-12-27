import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { courseApi, studentApi } from '../../09-rest-api-integration/studentApi.js';

export function DepartmentsPage() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    const [studentsRes, coursesRes] = await Promise.allSettled([
      studentApi.getAll(),
      courseApi.getAll()
    ]);

    if (studentsRes.status === 'fulfilled' && Array.isArray(studentsRes.value)) {
      setStudents(studentsRes.value);
    } else {
      setStudents([]);
      setErrorMessage('Unable to fetch live department metrics.');
    }

    if (coursesRes.status === 'fulfilled' && Array.isArray(coursesRes.value)) {
      setCourses(coursesRes.value);
    } else {
      setCourses([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const departments = useMemo(() => {
    const map = new Map();

    students.forEach((student) => {
      const name = student.department || 'Unassigned';
      const entry = map.get(name) || { name, students: [], courses: [] };
      entry.students.push(student);
      map.set(name, entry);
    });

    courses.forEach((course) => {
      const name = course.department || 'Unassigned';
      const entry = map.get(name) || { name, students: [], courses: [] };
      entry.courses.push(course);
      map.set(name, entry);
    });

    return Array.from(map.values())
      .map((item) => {
        const count = item.students.length;
        const avg = count
          ? (item.students.reduce((sum, s) => sum + Number(s.marks || 0), 0) / count).toFixed(1)
          : null;
        const passing = item.students.filter((s) => Number(s.marks || 0) >= 40).length;
        const topStudent = item.students.reduce(
          (best, cur) => (best == null || Number(cur.marks) > Number(best.marks) ? cur : best),
          null
        );
        return {
          ...item,
          studentCount: count,
          courseCount: item.courses.length,
          avgMarks: avg,
          passRate: count ? Math.round((passing / count) * 100) : null,
          topStudent
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [students, courses]);

  return (
    <section aria-labelledby="departments-heading">
      <div className="page-header">
        <div>
          <h2 id="departments-heading" className="page-title">Departments</h2>
          <p className="page-subtitle">Departmental student counts, course coverage, and cohort performance.</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={loadData} disabled={loading}>
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {errorMessage && (
        <div className="status-banner status-error" role="alert">
          <span>{errorMessage}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={loadData}>Retry</button>
        </div>
      )}

      {loading ? (
        <div className="grid-cards">
          {[1, 2, 3].map((n) => (
            <div key={n} className="card">
              <div className="skeleton-line" style={{ width: '60%' }} />
              <div className="skeleton-line" style={{ width: '40%' }} />
            </div>
          ))}
        </div>
      ) : departments.length === 0 ? (
        <article className="card empty-state">
          <p style={{ margin: 0 }}>No department data is currently available.</p>
        </article>
      ) : (
        <div className="grid-cards">
          {departments.map((dept) => (
            <article key={dept.name} className="card" style={{ marginBottom: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.05rem' }}>{dept.name}</h3>
                {dept.avgMarks != null && (
                  <span className="badge badge-pass">Avg {dept.avgMarks}%</span>
                )}
              </div>

              <dl style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem', margin: '0 0 1rem' }}>
                <div>
                  <dt style={{ fontSize: '0.76rem', color: 'var(--ink-subtle)' }}>Students</dt>
                  <dd style={{ margin: 0, fontWeight: 700, fontSize: '1.15rem' }} className="num-cell">{dept.studentCount}</dd>
                </div>
                <div>
                  <dt style={{ fontSize: '0.76rem', color: 'var(--ink-subtle)' }}>Courses</dt>
                  <dd style={{ margin: 0, fontWeight: 700, fontSize: '1.15rem' }} className="num-cell">{dept.courseCount}</dd>
                </div>
                <div>
                  <dt style={{ fontSize: '0.76rem', color: 'var(--ink-subtle)' }}>Pass Rate</dt>
                  <dd style={{ margin: 0, fontWeight: 600 }} className="num-cell">
                    {dept.passRate != null ? `${dept.passRate}%` : '—'}
                  </dd>
                </div>
                <div>
                  <dt style={{ fontSize: '0.76rem', color: 'var(--ink-subtle)' }}>Top Performer</dt>
                  <dd style={{ margin: 0, fontWeight: 600, fontSize: '0.85rem' }}>
                    {dept.topStudent ? dept.topStudent.studentName : '—'}
                  </dd>
                </div>
              </dl>

              <div className="btn-row">
                <Link
                  to={`/api-students?department=${encodeURIComponent(dept.name)}`}
                  className="btn btn-secondary btn-sm"
                >
                  View Students
                </Link>
                <Link
                  to={`/courses?department=${encodeURIComponent(dept.name)}`}
                  className="btn btn-secondary btn-sm"
                >
                  View Courses
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
