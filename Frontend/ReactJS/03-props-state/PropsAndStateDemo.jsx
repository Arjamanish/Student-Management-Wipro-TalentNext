import React, { useMemo, useState } from 'react';
import { SAMPLE_STUDENTS } from '../02-components-jsx/sampleStudents.js';
import { StudentCard } from '../02-components-jsx/StudentCard.jsx';

export function PropsAndStateDemo() {
  const [counter, setCounter] = useState(0);
  const [subjectMarks, setSubjectMarks] = useState({ java: '85', react: '90', sql: '78' });
  const [searchTerm, setSearchTerm] = useState('');

  const marksSummary = useMemo(() => {
    const scores = [subjectMarks.java, subjectMarks.react, subjectMarks.sql].map((v) => Number(v) || 0);
    const total = scores.reduce((sum, n) => sum + n, 0);
    const average = total / scores.length;
    const passed = scores.every((score) => score >= 40) && average >= 40;
    return { total, average: average.toFixed(2), status: passed ? 'Pass' : 'Fail' };
  }, [subjectMarks]);

  const filteredStudents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return SAMPLE_STUDENTS;
    return SAMPLE_STUDENTS.filter(
      (s) =>
        s.studentName.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q)
    );
  }, [searchTerm]);

  return (
    <section>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Attendance &amp; Marks Calculator</h2>
        <p style={{ marginBottom: 0, color: 'var(--ink-muted)' }}>
          Track session attendance, calculate subject totals and averages, and filter cohort profiles.
        </p>
      </div>

      <div className="grid-cards" style={{ marginBottom: '1.25rem' }}>
        <article className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ marginTop: 0 }}>Attendance Counter</h3>
          <p style={{ fontSize: '1.6rem', fontWeight: 700, margin: '0.5rem 0' }} data-testid="counter-value">
            {counter}
          </p>
          <div className="btn-row">
            <button type="button" className="btn" onClick={() => setCounter((c) => c + 1)}>Increment</button>
            <button type="button" className="btn btn-secondary" onClick={() => setCounter((c) => Math.max(0, c - 1))}>Decrement</button>
            <button type="button" className="btn btn-secondary" onClick={() => setCounter(0)}>Reset</button>
          </div>
        </article>

        <article className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ marginTop: 0 }}>Marks Calculator</h3>
          <div className="form-group">
            <label htmlFor="mark-java">Spring Boot (0–100)</label>
            <input
              id="mark-java"
              type="number"
              min="0"
              max="100"
              value={subjectMarks.java}
              onChange={(e) => setSubjectMarks((prev) => ({ ...prev, java: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label htmlFor="mark-react">ReactJS (0–100)</label>
            <input
              id="mark-react"
              type="number"
              min="0"
              max="100"
              value={subjectMarks.react}
              onChange={(e) => setSubjectMarks((prev) => ({ ...prev, react: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label htmlFor="mark-sql">MySQL &amp; JPA (0–100)</label>
            <input
              id="mark-sql"
              type="number"
              min="0"
              max="100"
              value={subjectMarks.sql}
              onChange={(e) => setSubjectMarks((prev) => ({ ...prev, sql: e.target.value }))}
            />
          </div>
          <p style={{ margin: 0 }} data-testid="marks-summary">
            <strong>Total:</strong> {marksSummary.total} / 300 | <strong>Average:</strong> {marksSummary.average}% |{' '}
            <span className={`badge ${marksSummary.status === 'Pass' ? 'badge-pass' : 'badge-fail'}`}>
              {marksSummary.status}
            </span>
          </p>
        </article>
      </div>

      <section className="card">
        <h3 style={{ marginTop: 0 }}>Student Search Application</h3>
        <div role="search">
          <div className="form-group">
            <label htmlFor="student-search">Search by name, department, or email</label>
            <input
              id="student-search"
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Type e.g. Computer Science or Meera..."
            />
          </div>
        </div>
        <div className="grid-cards">
          {filteredStudents.map((student) => (
            <StudentCard key={student.studentId} student={student} />
          ))}
        </div>
      </section>
    </section>
  );
}
