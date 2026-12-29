import React from 'react';

export function StudentDetails({ student }) {
  if (!student) {
    return (
      <section className="card">
        <h3>Student Details</h3>
        <p>Select any student card above to inspect their academic profile.</p>
      </section>
    );
  }

  return (
    <section className="card" aria-labelledby="student-details-heading">
      <h3 id="student-details-heading" style={{ marginTop: 0 }}>
        Student Details: {student.studentName}
      </h3>
      <ul>
        <li><strong>ID:</strong> {student.studentId}</li>
        <li><strong>Roll Number:</strong> {student.rollNumber}</li>
        <li><strong>Department:</strong> {student.department}</li>
        <li><strong>Email:</strong> {student.email}</li>
        <li><strong>Marks:</strong> {student.marks} / 100</li>
        <li><strong>Semester:</strong> {student.semester}</li>
      </ul>
    </section>
  );
}
