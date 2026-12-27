import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { courseApi, formatApiError, marksApi, studentApi } from '../../09-rest-api-integration/studentApi.js';

const EMPTY_COURSE = { courseCode: '', courseTitle: '', credits: '3', department: 'Computer Science' };

function openDialog(el) {
  if (!el) return;
  if (typeof el.showModal === 'function') {
    if (!el.open) el.showModal();
  } else {
    el.setAttribute('open', '');
  }
}

function closeDialog(el) {
  if (!el) return;
  if (typeof el.close === 'function') {
    if (el.open) el.close();
  } else {
    el.removeAttribute('open');
  }
}

export function CoursesCatalogPage() {
  const [searchParams] = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [marks, setMarks] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [deptFilter, setDeptFilter] = useState(searchParams.get('department') || 'ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const addDialogRef = useRef(null);
  const rosterDialogRef = useRef(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [courseForm, setCourseForm] = useState(EMPTY_COURSE);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    const [courseRes, marksRes, studentRes] = await Promise.allSettled([
      courseApi.getAll(),
      marksApi.getAll(),
      studentApi.getAll()
    ]);

    if (courseRes.status === 'fulfilled' && Array.isArray(courseRes.value)) {
      setCourses(courseRes.value);
    } else {
      setCourses([]);
      setErrorMessage('Unable to load course catalog. Verify the Course service is available.');
    }

    setMarks(marksRes.status === 'fulfilled' && Array.isArray(marksRes.value) ? marksRes.value : []);
    setStudents(studentRes.status === 'fulfilled' && Array.isArray(studentRes.value) ? studentRes.value : []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const studentById = useMemo(() => {
    const map = new Map();
    students.forEach((s) => map.set(s.studentId, s));
    return map;
  }, [students]);

  const departments = useMemo(() => {
    const set = new Set(['Computer Science', 'Information Technology', 'Electronics']);
    courses.forEach((c) => {
      if (c.department) set.add(c.department);
    });
    return Array.from(set).sort();
  }, [courses]);

  const enrichedCourses = useMemo(() => {
    return courses
      .map((course) => {
        const courseMarks = marks.filter((m) => Number(m.courseId) === Number(course.courseId));
        const roster = courseMarks.map((m) => ({
          ...m,
          student: studentById.get(m.studentId)
        }));
        const avg =
          courseMarks.length > 0
            ? (courseMarks.reduce((acc, m) => acc + Number(m.score || 0), 0) / courseMarks.length).toFixed(1)
            : null;
        return { ...course, roster, enrolledCount: courseMarks.length, avgScore: avg };
      })
      .filter((c) => {
        const matchesDept = deptFilter === 'ALL' || c.department === deptFilter;
        const q = searchQuery.trim().toLowerCase();
        const matchesSearch =
          !q ||
          String(c.courseCode || '').toLowerCase().includes(q) ||
          String(c.courseTitle || '').toLowerCase().includes(q) ||
          String(c.department || '').toLowerCase().includes(q);
        return matchesDept && matchesSearch;
      });
  }, [courses, marks, studentById, deptFilter, searchQuery]);

  const handleAddCourse = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const errs = {};
    if (!courseForm.courseCode.trim()) errs.courseCode = 'Course code is required.';
    if (!courseForm.courseTitle.trim()) errs.courseTitle = 'Course title is required.';
    if (!courseForm.department.trim()) errs.department = 'Department is required.';
    const creditsNum = Number(courseForm.credits);
    if (!creditsNum || creditsNum < 1) errs.credits = 'Credits must be at least 1.';

    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      const created = await courseApi.create({
        courseCode: courseForm.courseCode.trim().toUpperCase(),
        courseTitle: courseForm.courseTitle.trim(),
        credits: creditsNum,
        department: courseForm.department.trim()
      });
      setSuccessMessage(`Added course ${created.courseCode} — ${created.courseTitle}.`);
      setCourseForm(EMPTY_COURSE);
      closeDialog(addDialogRef.current);
      await loadCatalog();
    } catch (err) {
      setErrorMessage(formatApiError(err, 'Unable to add course. Course code may already exist.'));
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        closeDialog(addDialogRef.current);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="courses-heading">
      <div className="page-header">
        <div>
          <h2 id="courses-heading" className="page-title">Courses</h2>
          <p className="page-subtitle">Browse departmental curriculum offerings, credit allocations, and enrolled cohorts.</p>
        </div>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setFormErrors({});
            openDialog(addDialogRef.current);
          }}
        >
          + Add Course
        </button>
      </div>

      {successMessage && <div className="status-banner status-success" role="status">{successMessage}</div>}
      {errorMessage && (
        <div className="status-banner status-error" role="alert">
          <span>{errorMessage}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={loadCatalog}>Retry</button>
        </div>
      )}

      <article className="card">
        <div className="toolbar">
          <div role="search">
            <div className="toolbar-group">
              <label htmlFor="course-search" className="visually-hidden">Search courses</label>
              <input
                id="course-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search code or course title..."
                style={{ minWidth: '240px' }}
              />
            </div>
          </div>
          <div className="toolbar-group">
            <label htmlFor="course-dept-filter" className="visually-hidden">Filter courses by department</label>
            <select id="course-dept-filter" value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
              <option value="ALL">All Departments</option>
              {departments.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <p role="status">Loading course catalog...</p>
        ) : enrichedCourses.length === 0 ? (
          <div className="empty-state">
            <p style={{ margin: 0 }}>No courses match the active filters.</p>
          </div>
        ) : (
          <div className="table-wrapper" role="region" aria-label="Course catalog" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th scope="col">Code</th>
                  <th scope="col">Course Title</th>
                  <th scope="col">Department</th>
                  <th scope="col">Credits</th>
                  <th scope="col">Enrolled</th>
                  <th scope="col">Avg Score</th>
                  <th scope="col">Details</th>
                </tr>
              </thead>
              <tbody>
                {enrichedCourses.map((course) => (
                  <tr key={course.courseId || course.courseCode}>
                    <th scope="row" className="num-cell">{course.courseCode}</th>
                    <td>{course.courseTitle}</td>
                    <td>{course.department}</td>
                    <td className="num-cell">{course.credits}</td>
                    <td className="num-cell">{course.enrolledCount}</td>
                    <td className="num-cell">
                      {course.avgScore != null ? (
                        <span className="badge badge-pass">{course.avgScore}%</span>
                      ) : (
                        <span className="badge badge-neutral">No grades</span>
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          setSelectedCourse(course);
                          openDialog(rosterDialogRef.current);
                        }}
                      >
                        View Roster
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </article>

      <dialog ref={addDialogRef} className="portal-dialog" aria-labelledby="add-course-title">
        <div className="dialog-header">
          <h1 id="add-course-title" className="dialog-title">Add Course Offering</h1>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => closeDialog(addDialogRef.current)}>Close</button>
        </div>
        <form onSubmit={handleAddCourse} noValidate>
          <div className="dialog-body">
            <div className="form-group">
              <label htmlFor="course-code">Course Code *</label>
              <input
                id="course-code"
                type="text"
                placeholder="e.g., CS401"
                value={courseForm.courseCode}
                onChange={(e) => setCourseForm((p) => ({ ...p, courseCode: e.target.value }))}
                required
              />
              {formErrors.courseCode && <p className="error-text">{formErrors.courseCode}</p>}
            </div>
            <div className="form-group">
              <label htmlFor="course-title">Course Title *</label>
              <input
                id="course-title"
                type="text"
                value={courseForm.courseTitle}
                onChange={(e) => setCourseForm((p) => ({ ...p, courseTitle: e.target.value }))}
                required
              />
              {formErrors.courseTitle && <p className="error-text">{formErrors.courseTitle}</p>}
            </div>
            <div className="form-group">
              <label htmlFor="course-dept">Department *</label>
              <input
                id="course-dept"
                type="text"
                value={courseForm.department}
                onChange={(e) => setCourseForm((p) => ({ ...p, department: e.target.value }))}
                required
              />
              {formErrors.department && <p className="error-text">{formErrors.department}</p>}
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="course-credits">Credits *</label>
              <input
                id="course-credits"
                type="number"
                min="1"
                max="10"
                value={courseForm.credits}
                onChange={(e) => setCourseForm((p) => ({ ...p, credits: e.target.value }))}
                required
              />
              {formErrors.credits && <p className="error-text">{formErrors.credits}</p>}
            </div>
          </div>
          <div className="dialog-footer">
            <button type="button" className="btn btn-secondary" onClick={() => closeDialog(addDialogRef.current)}>Cancel</button>
            <button type="submit" className="btn" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Course'}
            </button>
          </div>
        </form>
      </dialog>

      <dialog ref={rosterDialogRef} className="portal-dialog" aria-labelledby="course-roster-title">
        <div className="dialog-header">
          <h1 id="course-roster-title" className="dialog-title">
            {selectedCourse ? `${selectedCourse.courseCode}: ${selectedCourse.courseTitle}` : 'Course Roster'}
          </h1>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => closeDialog(rosterDialogRef.current)}>Close</button>
        </div>
        <div className="dialog-body">
          {selectedCourse && (
            <>
              <p style={{ marginTop: 0, color: 'var(--ink-muted)' }}>
                Department: <strong>{selectedCourse.department}</strong> · Credits: <strong>{selectedCourse.credits}</strong>
              </p>
              {selectedCourse.roster.length === 0 ? (
                <p style={{ margin: 0 }}>No students have recorded assessments in this course yet.</p>
              ) : (
                <div className="table-wrapper">
                  <table style={{ minWidth: '340px' }}>
                    <thead>
                      <tr>
                        <th scope="col">Student</th>
                        <th scope="col">Score</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedCourse.roster.map((item) => (
                        <tr key={item.marksId}>
                          <th scope="row">
                            {item.student ? item.student.studentName : `Student #${item.studentId}`}
                          </th>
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
            </>
          )}
        </div>
        <div className="dialog-footer">
          <button type="button" className="btn btn-secondary" onClick={() => closeDialog(rosterDialogRef.current)}>Done</button>
        </div>
      </dialog>
    </section>
  );
}
