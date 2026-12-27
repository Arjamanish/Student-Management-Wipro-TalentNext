import React from 'react';

export function Welcome({ studentName = 'Aarav Kulkarni', rollNumber = 'WTN-CS-101', track = 'Full-Stack Java & React' }) {
  return (
    <section className="card" aria-labelledby="welcome-heading">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem' }}>
        <img src="/studenthub-badge.svg" alt="StudentHub logo" width="48" height="48" />
        <div>
          <h2 id="welcome-heading" style={{ margin: 0 }}>Welcome to StudentHub</h2>
          <p style={{ margin: 0, color: '#4a5d75' }}>Wipro TalentNext ReactJS Hands-on Lab (Vite + React)</p>
        </div>
      </div>

      <p>
        StudentHub is a unified academic management workspace built with Vite and React. Every syllabus module
        from JSX composition and state hooks to protected routing, Node.js streaming, and Spring Boot REST API
        integration is runnable from this application.
      </p>

      <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', margin: 0 }}>
        <div className="card" style={{ marginBottom: 0 }}>
          <dt style={{ fontWeight: 700 }}>Featured Student</dt>
          <dd style={{ margin: 0 }}>{studentName}</dd>
        </div>
        <div className="card" style={{ marginBottom: 0 }}>
          <dt style={{ fontWeight: 700 }}>Roll Number</dt>
          <dd style={{ margin: 0 }}>{rollNumber}</dd>
        </div>
        <div className="card" style={{ marginBottom: 0 }}>
          <dt style={{ fontWeight: 700 }}>Program Track</dt>
          <dd style={{ margin: 0 }}>{track}</dd>
        </div>
      </dl>
    </section>
  );
}
