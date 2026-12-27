import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { courseApi, formatApiError, marksApi, studentApi } from '../../09-rest-api-integration/studentApi.js';

export function EnrollmentsPage() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [studentId, setStudentId] = useState('');
  const [courseId, setCourseId] = useState('');
  const [score, setScore] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [transcriptStudentId, setTranscriptStudentId] = useState('');
  const [transcriptEntries, setTranscriptEntries] = useState([]);
  const [transcriptLoading, setTranscriptLoading] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    const [sRes, cRes, mRes] = await Promise.allSettled([
      studentApi.getAll(),
      courseApi.getAll(),
      marksApi.getAll()
    ]);

    const sList = sRes.status === 'fulfilled' && Array.isArray(sRes.value) ? sRes.value : [];
    const cList = cRes.status === 'fulfilled' && Array.isArray(cRes.value) ? cRes.value : [];
    const mList = mRes.status === 'fulfilled' && Array.isArray(mRes.value) ? mRes.value : [];

    setStudents(sList);
    setCourses(cList);
    setMarks(mList);

    if (sRes.status === 'rejected' || cRes.status === 'rejected' || mRes.status === 'rejected') {
      setErrorMessage('One or more academic enrollment services are currently unavailable.');
    }

    if (sList.length > 0) {
      setStudentId((prev) => prev || String(sList[0].studentId));
      setTranscriptStudentId((prev) => prev || String(sList[0].studentId));
    }
    if (cList.length > 0) {
      setCourseId((prev) => prev || String(cList[0].courseId));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (!transcriptStudentId) {
      setTranscriptEntries([]);
      return;
    }
    let active = true;
    setTranscriptLoading(true);
    marksApi
      .getStudentDetails(transcriptStudentId)
      .then((data) => {
        if (active) setTranscriptEntries(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setTranscriptEntries([]);
      })
      .finally(() => {
        if (active) setTranscriptLoading(false);
      });
    return () => {
      active = false;
    };
  }, [transcriptStudentId, marks]);

  const studentMap = useMemo(() => {
    const map = new Map();
    students.forEach((s) => map.set(Number(s.studentId), s));
    return map;
  }, [students]);

  const courseMap = useMemo(() => {
    const map = new Map();
    courses.forEach((c) => map.set(Number(c.courseId), c));
    return map;
  }, [courses]);

  const handleEnrollSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMessage('');
    setSuccessMessage('');

    const numericScore = Number(score);
    if (!studentId || !courseId || score === '' || Number.isNaN(numericScore) || numericScore < 0 || numericScore > 100) {
      setErrorMessage('Select a student, choose a course, and enter a valid score between 0 and 100.');
      return;
    }

    setSubmitting(true);
    try {
      await marksApi.create({
        studentId: Number(studentId),
        courseId: Number(courseId),
        score: numericScore
      });
      const stName = studentMap.get(Number(studentId))?.studentName || `Student #${studentId}`;
      const crCode = courseMap.get(Number(courseId))?.courseCode || `Course #${courseId}`;
      setSuccessMessage(`Recorded ${numericScore}% grade for ${stName} in ${crCode}.`);
      setScore('');
      await loadAll();
    } catch (err) {
      setErrorMessage(formatApiError(err, 'Unable to save enrollment grade record.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="enrollments-heading">
      <div className="page-header">
        <div>
          <h2 id="enrollments-heading" className="page-title">Enrollments &amp; Grades</h2>
          <p className="page-subtitle">Record course assessments and inspect student academic transcripts.</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={loadAll} disabled={loading}>
          Refresh
        </button>
      </div>

      {successMessage && <div className="status-banner status-success" role="status">{successMessage}</div>}
      {errorMessage && <div className="status-banner status-error" role="alert">{errorMessage}</div>}

      <div className="two-col-grid">
        <article className="card" style={{ marginBottom: 0 }}>
          <h3 className="card-title" style={{ marginBottom: '0.9rem' }}>Record Course Enrollment &amp; Score</h3>
          <form onSubmit={handleEnrollSubmit}>
            <div className="form-group">
              <label htmlFor="enroll-student">Student *</label>
              <select
                id="enroll-student"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                required
              >
                {students.length === 0 && <option value="">No students available</option>}
                {students.map((s) => (
                  <option key={s.studentId} value={s.studentId}>
                    {s.studentName} ({s.department})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="enroll-course">Course *</label>
              <select
                id="enroll-course"
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                required
              >
                {courses.length === 0 && <option value="">No courses available</option>}
                {courses.map((c) => (
                  <option key={c.courseId} value={c.courseId}>
                    {c.courseCode} — {c.courseTitle} ({c.credits} cr)
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="enroll-score">Assessment Score (0–100) *</label>
              <input
                id="enroll-score"
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={score}
                onChange={(e) => setScore(e.target.value)}
                placeholder="e.g., 89.5"
                required
              />
            </div>

            <button type="submit" className="btn" disabled={submitting || !students.length || !courses.length}>
              {submitting ? 'Recording...' : 'Record Enrollment Grade'}
            </button>
          </form>
        </article>

        <article className="card" style={{ marginBottom: 0 }}>
          <div className="card-header">
            <h3 className="card-title">Student Transcript Lookup</h3>
            <div style={{ minWidth: '210px' }}>
              <label htmlFor="transcript-student" className="visually-hidden">Select student transcript</label>
              <select
                id="transcript-student"
                value={transcriptStudentId}
                onChange={(e) => setTranscriptStudentId(e.target.value)}
                style={{ width: '100%', padding: '0.4rem 0.6rem', borderRadius: '6px', border: '1px solid var(--border-strong)' }}
              >
                {students.map((s) => (
                  <option key={s.studentId} value={s.studentId}>{s.studentName}</option>
                ))}
              </select>
            </div>
          </div>

          {transcriptLoading ? (
            <p>Loading transcript...</p>
          ) : transcriptEntries.length === 0 ? (
            <div className="empty-state" style={{ padding: '1.5rem 1rem' }}>
              <p style={{ margin: 0 }}>No course enrollments recorded for the selected student.</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table style={{ minWidth: '340px' }}>
                <thead>
                  <tr>
                    <th scope="col">Course</th>
                    <th scope="col">Credits</th>
                    <th scope="col">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {transcriptEntries.map((item) => (
                    <tr key={item.marksId}>
                      <th scope="row">{item.course?.courseCode} — {item.course?.courseTitle}</th>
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
      </div>

      <article className="card">
        <div className="card-header">
          <h3 className="card-title">All Recorded Enrollments ({marks.length})</h3>
        </div>
        {loading ? (
          <p role="status">Loading enrollment records...</p>
        ) : marks.length === 0 ? (
          <div className="empty-state">
            <p style={{ margin: 0 }}>No enrollment records found.</p>
          </div>
        ) : (
          <div className="table-wrapper" role="region" aria-label="Enrollment records" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th scope="col">Record ID</th>
                  <th scope="col">Student</th>
                  <th scope="col">Course</th>
                  <th scope="col">Credits</th>
                  <th scope="col">Score</th>
                  <th scope="col">Standing</th>
                </tr>
              </thead>
              <tbody>
                {marks.map((entry) => {
                  const st = studentMap.get(Number(entry.studentId));
                  const cr = courseMap.get(Number(entry.courseId));
                  const numScore = Number(entry.score);
                  return (
                    <tr key={entry.marksId}>
                      <td className="num-cell">#{entry.marksId}</td>
                      <th scope="row">{st ? st.studentName : `Student #${entry.studentId}`}</th>
                      <td>{cr ? `${cr.courseCode} — ${cr.courseTitle}` : `Course #${entry.courseId}`}</td>
                      <td className="num-cell">{cr ? cr.credits : '—'}</td>
                      <td className="num-cell">{entry.score}%</td>
                      <td>
                        <span className={`badge ${numScore >= 85 ? 'badge-pass' : numScore >= 40 ? '' : 'badge-fail'}`}>
                          {numScore >= 85 ? 'Distinction' : numScore >= 40 ? 'Pass' : 'Needs Review'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </article>
    </section>
  );
}
