import React from 'react';

export function Welcome({ studentName = 'Aarav Kulkarni', rollNumber = 'SH-CS-101', track = 'Computer Science Honors' }) {
  return (
    <section className="card" aria-labelledby="welcome-heading">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem' }}>
        <img src="/studenthub-badge.svg" alt="StudentHub" width="44" height="44" />
        <div>
          <h2 id="welcome-heading" style={{ margin: 0 }}>Welcome to StudentHub</h2>
          <p style={{ margin: 0, color: 'var(--ink-muted)' }}>Academic Records &amp; Cohort Portal</p>
        </div>
      </div>

      <p>
        StudentHub provides centralized student directories, course catalogs, departmental metrics, and academic
        performance tracking for university advisors and administrators.
      </p>

      <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', margin: 0 }}>
        <div className="card" style={{ marginBottom: 0 }}>
          <dt style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--ink-muted)' }}>Featured Student</dt>
          <dd style={{ margin: 0, fontWeight: 600 }}>{studentName}</dd>
        </div>
        <div className="card" style={{ marginBottom: 0 }}>
          <dt style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--ink-muted)' }}>Roll Number</dt>
          <dd style={{ margin: 0, fontWeight: 600 }}>{rollNumber}</dd>
        </div>
        <div className="card" style={{ marginBottom: 0 }}>
          <dt style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--ink-muted)' }}>Program Track</dt>
          <dd style={{ margin: 0, fontWeight: 600 }}>{track}</dd>
        </div>
      </dl>
    </section>
  );
}
