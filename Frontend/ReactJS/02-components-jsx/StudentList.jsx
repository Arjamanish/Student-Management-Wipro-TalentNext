import React, { useState } from 'react';
import { SAMPLE_STUDENTS } from './sampleStudents.js';
import { StudentCard } from './StudentCard.jsx';
import { StudentDetails } from './StudentDetails.jsx';

export function StudentList({ students = SAMPLE_STUDENTS }) {
  const [selectedStudent, setSelectedStudent] = useState(students[0] ?? null);

  return (
    <section>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Cohort Cards Directory</h2>
        <p style={{ marginBottom: 0, color: 'var(--ink-muted)' }}>
          Select any student card to inspect their complete academic profile.
        </p>
      </div>

      <div className="grid-cards" style={{ marginBottom: '1.25rem' }}>
        {students.map((student) => (
          <StudentCard
            key={student.studentId}
            student={student}
            isSelected={selectedStudent?.studentId === student.studentId}
            onSelect={setSelectedStudent}
          />
        ))}
      </div>

      <StudentDetails student={selectedStudent} />
    </section>
  );
}
