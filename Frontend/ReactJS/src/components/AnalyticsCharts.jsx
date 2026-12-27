import React, { useMemo, useState } from 'react';

const BAR_PALETTE = ['#2563eb', '#0284c7', '#0d9488', '#4f46e5', '#64748b'];

export function AnalyticsCharts({
  departmentBreakdown = [],
  courseOverview = [],
  students = [],
  selectedTier,
  onSelectTier,
  onSelectDepartment
}) {
  const [hoveredDept, setHoveredDept] = useState(null);
  const [hoveredCourse, setHoveredCourse] = useState(null);

  const tiers = useMemo(() => {
    const distinction = students.filter((s) => Number(s.marks) >= 85);
    const proficient = students.filter((s) => Number(s.marks) >= 60 && Number(s.marks) < 85);
    const pass = students.filter((s) => Number(s.marks) >= 40 && Number(s.marks) < 60);
    const attention = students.filter((s) => Number(s.marks) < 40);
    const total = students.length || 1;
    return [
      { key: 'distinction', label: 'Distinction (85–100%)', color: '#15803d', list: distinction, pct: Math.round((distinction.length / total) * 100) },
      { key: 'proficient', label: 'Proficient (60–84%)', color: '#2563eb', list: proficient, pct: Math.round((proficient.length / total) * 100) },
      { key: 'pass', label: 'Passing (40–59%)', color: '#0284c7', list: pass, pct: Math.round((pass.length / total) * 100) },
      { key: 'attention', label: 'Needs Attention (<40%)', color: '#b91c1c', list: attention, pct: Math.round((attention.length / total) * 100) }
    ];
  }, [students]);

  const maxDeptCount = useMemo(
    () => Math.max(1, ...departmentBreakdown.map((d) => d.count)),
    [departmentBreakdown]
  );

  const donutGradient = useMemo(() => {
    if (students.length === 0) return 'conic-gradient(#e2e8f0 0% 100%)';
    let acc = 0;
    const segments = [];
    tiers.forEach((tier) => {
      const share = (tier.list.length / students.length) * 100;
      if (share > 0) {
        segments.push(`${tier.color} ${acc.toFixed(1)}% ${(acc + share).toFixed(1)}%`);
        acc += share;
      }
    });
    return segments.length ? `conic-gradient(${segments.join(', ')})` : 'conic-gradient(#e2e8f0 0% 100%)';
  }, [tiers, students.length]);

  const maxCourseEnrolled = useMemo(
    () => Math.max(1, ...courseOverview.map((c) => c.enrolledCount)),
    [courseOverview]
  );

  return (
    <div className="two-col-grid">
      {/* Interactive Department Bar Chart */}
      <article className="card" style={{ marginBottom: 0 }}>
        <div className="card-header">
          <div>
            <h3 className="card-title">Students &amp; Average Marks by Department</h3>
            <p style={{ margin: '0.15rem 0 0', fontSize: '0.8rem', color: 'var(--ink-subtle)' }}>
              Hover for details or click a department to view its student roster
            </p>
          </div>
          {hoveredDept && (
            <span className="badge" aria-live="polite">
              {hoveredDept.name}: {hoveredDept.count} student(s), Avg {hoveredDept.avg}%
            </span>
          )}
        </div>

        {departmentBreakdown.length === 0 ? (
          <div className="empty-state" style={{ padding: '1.5rem 1rem' }}>
            <p style={{ margin: 0 }}>No department records available to chart.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {departmentBreakdown.map((dept, index) => {
              const barPct = Math.max(10, Math.round((dept.count / maxDeptCount) * 100));
              const fill = BAR_PALETTE[index % BAR_PALETTE.length];
              return (
                <button
                  key={dept.name}
                  type="button"
                  onMouseEnter={() => setHoveredDept(dept)}
                  onFocus={() => setHoveredDept(dept)}
                  onMouseLeave={() => setHoveredDept(null)}
                  onClick={() => onSelectDepartment?.(dept.name)}
                  style={{
                    background: 'transparent',
                    border: '1px solid transparent',
                    borderRadius: '8px',
                    padding: '0.35rem 0.4rem',
                    textAlign: 'left',
                    cursor: 'pointer',
                    font: 'inherit'
                  }}
                >
                  <div className="dist-meta" style={{ marginBottom: '0.3rem' }}>
                    <strong>{dept.name}</strong>
                    <span className="num-cell" style={{ color: 'var(--ink-muted)' }}>
                      {dept.count} student(s) · Avg <strong>{dept.avg}%</strong>
                    </span>
                  </div>
                  <div className="dist-track" style={{ height: '12px' }}>
                    <div
                      className="dist-fill"
                      style={{
                        width: `${barPct}%`,
                        background: fill,
                        transition: 'width 200ms ease'
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </article>

      {/* Interactive Standing Distribution Donut */}
      <article className="card" style={{ marginBottom: 0 }}>
        <div className="card-header">
          <div>
            <h3 className="card-title">Academic Standing Distribution</h3>
            <p style={{ margin: '0.15rem 0 0', fontSize: '0.8rem', color: 'var(--ink-subtle)' }}>
              Click any standing tier to filter the highlighted cohort below
            </p>
          </div>
          {selectedTier !== 'all' && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => onSelectTier?.('all')}>
              Show All
            </button>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
          <div
            role="img"
            aria-label={`Cohort performance breakdown across ${students.length} students`}
            style={{
              width: '132px',
              height: '132px',
              borderRadius: '999px',
              background: donutGradient,
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0
            }}
          >
            <div
              style={{
                width: '84px',
                height: '84px',
                borderRadius: '999px',
                background: '#ffffff',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <strong style={{ fontSize: '1.2rem', lineHeight: 1.1 }} className="num-cell">
                {students.length}
              </strong>
              <span style={{ fontSize: '0.7rem', color: 'var(--ink-subtle)' }}>Students</span>
            </div>
          </div>

          <div style={{ flex: 1, minWidth: '210px', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            {tiers.map((tier) => {
              const active = selectedTier === tier.key;
              return (
                <button
                  key={tier.key}
                  type="button"
                  onClick={() => onSelectTier?.(active ? 'all' : tier.key)}
                  aria-pressed={active}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.6rem',
                    padding: '0.45rem 0.65rem',
                    borderRadius: '8px',
                    border: active ? `1px solid ${tier.color}` : '1px solid var(--border)',
                    background: active ? 'var(--accent-soft)' : 'var(--surface)',
                    font: 'inherit',
                    fontSize: '0.84rem',
                    cursor: 'pointer'
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                    <span
                      style={{
                        width: '10px',
                        height: '10px',
                        borderRadius: '999px',
                        background: tier.color,
                        display: 'inline-block'
                      }}
                      aria-hidden="true"
                    />
                    <span>{tier.label}</span>
                  </span>
                  <strong className="num-cell">{tier.list.length} ({tier.pct}%)</strong>
                </button>
              );
            })}
          </div>
        </div>
      </article>

      {/* Course Enrollment & Average Score Comparison */}
      <article className="card" style={{ marginBottom: 0, gridColumn: '1 / -1' }}>
        <div className="card-header">
          <div>
            <h3 className="card-title">Course Enrollment &amp; Score Comparison</h3>
            <p style={{ margin: '0.15rem 0 0', fontSize: '0.8rem', color: 'var(--ink-subtle)' }}>
              Enrolled assessments per course vs cohort average marks
            </p>
          </div>
          {hoveredCourse && (
            <span className="badge" aria-live="polite">
              {hoveredCourse.courseCode}: {hoveredCourse.enrolledCount} graded enrollment(s)
              {hoveredCourse.avgScore != null ? ` · Avg ${hoveredCourse.avgScore}%` : ''}
            </span>
          )}
        </div>

        {courseOverview.length === 0 ? (
          <div className="empty-state" style={{ padding: '1.25rem 1rem' }}>
            <p style={{ margin: 0 }}>No course catalog records available.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.9rem' }}>
            {courseOverview.map((course) => {
              const enrollWidth = course.enrolledCount > 0 ? Math.max(12, Math.round((course.enrolledCount / maxCourseEnrolled) * 100)) : 4;
              return (
                <div
                  key={course.courseId || course.courseCode}
                  onMouseEnter={() => setHoveredCourse(course)}
                  onMouseLeave={() => setHoveredCourse(null)}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    padding: '0.8rem 0.95rem',
                    background: 'var(--surface-subtle)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                    <strong className="num-cell" style={{ fontSize: '0.86rem' }}>{course.courseCode}</strong>
                    <span className={`badge ${course.avgScore != null ? 'badge-pass' : 'badge-neutral'}`}>
                      {course.avgScore != null ? `Avg ${course.avgScore}%` : 'No grades'}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.5rem' }}>{course.courseTitle}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginBottom: '0.25rem' }} className="num-cell">
                    {course.enrolledCount} graded enrollment(s) · {course.credits} credits
                  </div>
                  <div className="dist-track">
                    <div className="dist-fill" style={{ width: `${enrollWidth}%`, background: '#0284c7' }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </article>
    </div>
  );
}
