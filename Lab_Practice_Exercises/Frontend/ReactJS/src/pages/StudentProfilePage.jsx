import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { marksApi, studentApi } from '../../09-rest-api-integration/studentApi.js';

export function StudentProfilePage() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [transcript, setTranscript] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const record = await studentApi.getById(id);
      setStudent(record);
      try {
        const grades = await marksApi.getStudentDetails(id);
        setTranscript(Array.isArray(grades) ? grades : []);
      } catch {
        setTranscript([]);
      }
    } catch {
      setStudent(null);
      setErrorMessage(`Student record #${id} could not be retrieved.`);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  return (
    <section aria-labelledby="student-profile-title">
      <div className="page-header">
        <div>
          <h2 id="student-profile-title" className="page-title">
            {student ? student.studentName : 'Student Profile'}
          </h2>
          <p className="page-subtitle">Comprehensive academic record and course assessment history.</p>
        </div>
        <div className="btn-row">
          <Link to="/api-students" className="btn btn-secondary">Back to Students</Link>
          <Link to="/enrollments" className="btn">Record Course Grade</Link>
        </div>
      </div>

      {loading ? (
        <article className="card">
          <p role="status" style={{ margin: 0 }}>Loading student profile...</p>
        </article>
      ) : errorMessage ? (
        <div className="status-banner status-error" role="alert">
          <span>{errorMessage}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={loadProfile}>Retry</button>
        </div>
      ) : student && (
        <>
          <article className="card">
            <h3 className="card-title" style={{ marginBottom: '1rem' }}>Student Details</h3>
            <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', margin: 0 }}>
              <div>
                <dt style={{ fontSize: '0.78rem', color: 'var(--ink-subtle)', fontWeight: 600 }}>Student ID</dt>
                <dd style={{ margin: 0, fontWeight: 700 }} className="num-cell">#{student.studentId}</dd>
              </div>
              <div>
                <dt style={{ fontSize: '0.78rem', color: 'var(--ink-subtle)', fontWeight: 600 }}>Full Name</dt>
                <dd style={{ margin: 0, fontWeight: 700 }}>{student.studentName}</dd>
              </div>
              <div>
                <dt style={{ fontSize: '0.78rem', color: 'var(--ink-subtle)', fontWeight: 600 }}>Department</dt>
                <dd style={{ margin: 0, fontWeight: 600 }}>{student.department}</dd>
              </div>
              <div>
                <dt style={{ fontSize: '0.78rem', color: 'var(--ink-subtle)', fontWeight: 600 }}>Email Address</dt>
                <dd style={{ margin: 0 }}>{student.email}</dd>
              </div>
              <div>
                <dt style={{ fontSize: '0.78rem', color: 'var(--ink-subtle)', fontWeight: 600 }}>Cumulative Marks</dt>
                <dd style={{ margin: 0 }}>
                  <span className={`badge ${Number(student.marks) >= 85 ? 'badge-pass' : Number(student.marks) >= 40 ? '' : 'badge-fail'}`}>
                    {student.marks} / 100
                  </span>
                </dd>
              </div>
            </dl>
          </article>

          <article className="card">
            <div className="card-header">
              <h3 className="card-title">Course Enrollments &amp; Grades ({transcript.length})</h3>
            </div>
            {transcript.length === 0 ? (
              <div className="empty-state" style={{ padding: '1.5rem 1rem' }}>
                <p style={{ margin: 0 }}>No course assessment scores have been recorded for this student yet.</p>
              </div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Course Code</th>
                      <th scope="col">Course Title</th>
                      <th scope="col">Department</th>
                      <th scope="col">Credits</th>
                      <th scope="col">Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transcript.map((item) => (
                      <tr key={item.marksId}>
                        <th scope="row" className="num-cell">{item.course?.courseCode}</th>
                        <td>{item.course?.courseTitle}</td>
                        <td>{item.course?.department}</td>
                        <td className="num-cell">{item.course?.credits ?? '—'}</td>
                        <td className="num-cell">
                          <span className={`badge ${Number(item.score) >= 40 ? 'badge-pass' : 'badge-fail'}`}>
                            {item.score}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </article>
        </>
      )}
    </section>
  );
}
