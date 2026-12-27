import React from 'react';
import { Link, NavLink, Outlet, useNavigate, useParams } from 'react-router-dom';
import { SAMPLE_STUDENTS } from '../02-components-jsx/sampleStudents.js';

export function NestedStudentsLayout() {
  return (
    <section>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Module 8: Nested &amp; Dynamic Routing + Node.js HTTP Server</h2>
        <p style={{ marginBottom: '0.75rem' }}>
          Select any student below to render a nested dynamic route (`/nested-students/:studentId`).
        </p>
        <nav className="btn-row" aria-label="Nested student directory">
          {SAMPLE_STUDENTS.map((s) => (
            <NavLink
              key={s.studentId}
              to={`/nested-students/${s.studentId}`}
              className="btn btn-secondary"
            >
              {s.studentId}: {s.studentName}
            </NavLink>
          ))}
        </nav>
      </div>

      <Outlet />
    </section>
  );
}

export function NestedStudentOverview() {
  return (
    <article className="card">
      <h3 style={{ marginTop: 0 }}>Select a Student</h3>
      <p style={{ marginBottom: 0 }}>
        Choose a student button above to navigate dynamically to `/nested-students/:studentId`.
      </p>
    </article>
  );
}

export function DynamicStudentDetail() {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const student = SAMPLE_STUDENTS.find((s) => String(s.studentId) === String(studentId));

  if (!student) {
    return (
      <article className="card status-banner status-error">
        <h3 style={{ marginTop: 0 }}>Student #{studentId} Not Found</h3>
        <button type="button" className="btn btn-secondary" onClick={() => navigate('/nested-students')}>
          Back to Directory
        </button>
      </article>
    );
  }

  return (
    <article className="card">
      <h3 style={{ marginTop: 0 }}>Dynamic Route Profile — ID {student.studentId}</h3>
      <ul>
        <li><strong>Name:</strong> {student.studentName}</li>
        <li><strong>Roll Number:</strong> {student.rollNumber}</li>
        <li><strong>Department:</strong> {student.department}</li>
        <li><strong>Email:</strong> {student.email}</li>
        <li><strong>Marks:</strong> {student.marks}%</li>
      </ul>
      <div className="btn-row">
        <button type="button" className="btn btn-secondary" onClick={() => navigate('/nested-students')}>
          Clear Selection
        </button>
        <Link className="btn" to="/api-students">Open Live REST API Integration (M9)</Link>
      </div>
    </article>
  );
}
