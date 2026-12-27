import React, { useEffect, useState } from 'react';
import { SAMPLE_STUDENTS } from '../02-components-jsx/sampleStudents.js';

/**
 * Higher-Order Component that logs mount and prop renders for wrapped components.
 */
export function withLogger(WrappedComponent, componentLabel) {
  function LoggedComponent(props) {
    useEffect(() => {
      console.info(`[withLogger] ${componentLabel} mounted with ${props.items?.length ?? 0} item(s).`);
    }, [props.items?.length]);

    return (
      <div className="card" style={{ marginBottom: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <span className="badge">HOC: withLogger({componentLabel})</span>
          <small style={{ color: '#4a5d75' }}>Items: {props.items?.length ?? 0}</small>
        </div>
        <WrappedComponent {...props} />
      </div>
    );
  }
  LoggedComponent.displayName = `withLogger(${componentLabel})`;
  return LoggedComponent;
}

function BasicStudentList({ items }) {
  return (
    <ul style={{ marginBottom: 0 }}>
      {items.map((student) => (
        <li key={student.studentId}>
          <strong>{student.studentName}</strong> — {student.department} ({student.marks}%)
        </li>
      ))}
    </ul>
  );
}

function BasicCourseList({ items }) {
  return (
    <ul style={{ marginBottom: 0 }}>
      {items.map((course) => (
        <li key={course.code}>
          <strong>{course.code}</strong>: {course.title} ({course.credits} credits)
        </li>
      ))}
    </ul>
  );
}

export const StudentListWithLogger = withLogger(BasicStudentList, 'StudentList');
export const CourseListWithLogger = withLogger(BasicCourseList, 'CourseList');

/**
 * Render Props pattern sharing filter logic without wrapping component hierarchy.
 */
export function DataFilterProvider({ data, render }) {
  const [minMarks, setMinMarks] = useState(80);
  const filtered = data.filter((item) => item.marks >= minMarks);
  return render({ minMarks, setMinMarks, filtered });
}

const SAMPLE_COURSES = [
  { code: 'CS301', title: 'Spring Boot & Microservices', credits: 4 },
  { code: 'CS302', title: 'Modern ReactJS Engineering', credits: 3 },
  { code: 'IT305', title: 'Angular & TypeScript', credits: 4 }
];

export function HocAndRenderPropsDemo() {
  return (
    <section>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Module 6: Higher-Order Components (HOC) &amp; Render Props</h2>
        <p style={{ marginBottom: 0 }}>
          Demonstrates `withLogger` wrapping both `StudentList` and `CourseList`, alongside a `DataFilterProvider` render-props component.
        </p>
      </div>

      <div className="grid-cards" style={{ marginBottom: '1.25rem' }}>
        <StudentListWithLogger items={SAMPLE_STUDENTS} />
        <CourseListWithLogger items={SAMPLE_COURSES} />
      </div>

      <article className="card">
        <h3 style={{ marginTop: 0 }}>Render Props Example (`DataFilterProvider`)</h3>
        <DataFilterProvider
          data={SAMPLE_STUDENTS}
          render={({ minMarks, setMinMarks, filtered }) => (
            <div>
              <div className="form-group" style={{ maxWidth: '320px' }}>
                <label htmlFor="render-props-threshold">Minimum Marks Filter: {minMarks}%</label>
                <input
                  id="render-props-threshold"
                  type="range"
                  min="50"
                  max="95"
                  value={minMarks}
                  onChange={(e) => setMinMarks(Number(e.target.value))}
                />
              </div>
              <p>Matching high-performing students ({filtered.length}):</p>
              <ul style={{ marginBottom: 0 }}>
                {filtered.map((s) => (
                  <li key={s.studentId}>{s.studentName} — {s.marks}%</li>
                ))}
              </ul>
            </div>
          )}
        />
      </article>
    </section>
  );
}
