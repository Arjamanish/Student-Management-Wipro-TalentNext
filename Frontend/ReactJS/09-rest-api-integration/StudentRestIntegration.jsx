import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { formatApiError, marksApi, studentApi } from './studentApi.js';

const EMPTY_FORM = { studentName: '', department: 'Computer Science', email: '', marks: '' };
const DEFAULT_DEPARTMENTS = ['Computer Science', 'Information Technology', 'Electronics', 'Mechanical', 'Civil'];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const textCollator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

function openNativeDialog(dialogEl) {
  if (!dialogEl) return;
  if (typeof dialogEl.showModal === 'function') {
    if (!dialogEl.open) dialogEl.showModal();
  } else {
    dialogEl.setAttribute('open', '');
  }
}

function closeNativeDialog(dialogEl) {
  if (!dialogEl) return;
  if (typeof dialogEl.close === 'function') {
    if (dialogEl.open) dialogEl.close();
  } else {
    dialogEl.removeAttribute('open');
  }
}

export function StudentRestIntegration() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialDept = searchParams.get('department') || 'ALL';

  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState(initialDept);
  const [sortState, setSortState] = useState({ key: 'studentId', direction: 'ascending' });
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Modal state
  const formDialogRef = useRef(null);
  const detailsDialogRef = useRef(null);
  const deleteDialogRef = useRef(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formState, setFormState] = useState(EMPTY_FORM);
  const [touched, setTouched] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [detailStudent, setDetailStudent] = useState(null);
  const [detailGrades, setDetailGrades] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const paramDept = searchParams.get('department');
    if (paramDept) {
      setDepartmentFilter(paramDept);
    }
  }, [searchParams]);

  const loadStudents = useCallback(async (query = '') => {
    setLoading(true);
    setErrorMessage('');
    try {
      const data = await studentApi.getAll(query);
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message ||
          'Unable to load student records right now. Please verify service availability and retry.'
      );
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStudents('');
  }, [loadStudents]);

  const departmentOptions = useMemo(() => {
    const set = new Set(DEFAULT_DEPARTMENTS);
    students.forEach((s) => {
      if (s.department) set.add(s.department);
    });
    return Array.from(set).sort((a, b) => textCollator.compare(a, b));
  }, [students]);

  const filteredAndSortedStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = students.filter((student) => {
      const matchesDept = departmentFilter === 'ALL' || student.department === departmentFilter;
      if (!matchesDept) return false;
      if (!q) return true;
      return (
        String(student.studentName || '').toLowerCase().includes(q) ||
        String(student.email || '').toLowerCase().includes(q) ||
        String(student.department || '').toLowerCase().includes(q) ||
        String(student.studentId || '').includes(q)
      );
    });

    const factor = sortState.direction === 'ascending' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      if (sortState.key === 'studentId' || sortState.key === 'marks') {
        return factor * (Number(a[sortState.key] || 0) - Number(b[sortState.key] || 0));
      }
      return factor * textCollator.compare(String(a[sortState.key] || ''), String(b[sortState.key] || ''));
    });
  }, [students, searchQuery, departmentFilter, sortState]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedStudents.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pagedStudents = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredAndSortedStudents.slice(start, start + pageSize);
  }, [filteredAndSortedStudents, safePage, pageSize]);

  const toggleSort = (key) => {
    setSortState((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'ascending' ? 'descending' : 'ascending'
    }));
  };

  const validateField = (name, value) => {
    const trimmed = String(value ?? '').trim();
    if (name === 'studentName' && trimmed.length < 2) {
      return 'Enter full student name (at least 2 characters).';
    }
    if (name === 'department' && !trimmed) {
      return 'Department is required.';
    }
    if (name === 'email') {
      if (!trimmed) return 'Email address is required.';
      if (!EMAIL_PATTERN.test(trimmed)) return 'Enter an email in the format name@domain.edu.';
    }
    if (name === 'marks') {
      const numeric = Number(trimmed);
      if (!trimmed || Number.isNaN(numeric) || numeric < 0 || numeric > 100) {
        return 'Enter valid marks between 0 and 100.';
      }
    }
    return '';
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormState(EMPTY_FORM);
    setTouched({});
    setFieldErrors({});
    setFormOpen(true);
    openNativeDialog(formDialogRef.current);
  };

  const openEditModal = (student) => {
    setEditingId(student.studentId);
    setFormState({
      studentName: student.studentName || '',
      department: student.department || 'Computer Science',
      email: student.email || '',
      marks: String(student.marks ?? '')
    });
    setTouched({});
    setFieldErrors({});
    setFormOpen(true);
    openNativeDialog(formDialogRef.current);
  };

  const closeFormModal = () => {
    setFormOpen(false);
    setEditingId(null);
    closeNativeDialog(formDialogRef.current);
  };

  const openDetailsModal = async (student) => {
    setDetailStudent(student);
    setDetailGrades([]);
    setDetailLoading(true);
    openNativeDialog(detailsDialogRef.current);
    try {
      const records = await marksApi.getStudentDetails(student.studentId);
      setDetailGrades(Array.isArray(records) ? records : []);
    } catch {
      setDetailGrades([]);
    } finally {
      setDetailLoading(false);
    }
  };

  const openDeleteModal = (student) => {
    setDeleteTarget(student);
    openNativeDialog(deleteDialogRef.current);
  };

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    }
  };

  const handleFieldBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setFieldErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const nextErrors = {};
    ['studentName', 'department', 'email', 'marks'].forEach((key) => {
      const err = validateField(key, formState[key]);
      if (err) nextErrors[key] = err;
    });
    setTouched({ studentName: true, department: true, email: true, marks: true });
    setFieldErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      const firstInvalid = Object.keys(nextErrors)[0];
      document.getElementById(`student-form-${firstInvalid}`)?.focus();
      return;
    }

    const payload = {
      studentName: formState.studentName.trim(),
      department: formState.department.trim(),
      email: formState.email.trim(),
      marks: Number(formState.marks)
    };

    setSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      if (editingId != null) {
        await studentApi.update(editingId, payload);
        setSuccessMessage(`Updated record for ${payload.studentName}.`);
      } else {
        const created = await studentApi.create(payload);
        setSuccessMessage(`Registered ${created.studentName} (ID ${created.studentId}).`);
      }
      closeFormModal();
      setFormState(EMPTY_FORM);
      await loadStudents('');
    } catch (err) {
      setErrorMessage(formatApiError(err, 'Unable to save student record. Please check inputs and try again.'));
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        closeFormModal();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      await studentApi.remove(deleteTarget.studentId);
      setSuccessMessage(`Removed student record for ${deleteTarget.studentName}.`);
      closeNativeDialog(deleteDialogRef.current);
      setDeleteTarget(null);
      await loadStudents('');
    } catch (err) {
      setErrorMessage(formatApiError(err, 'Unable to delete student record.'));
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        closeNativeDialog(deleteDialogRef.current);
        setDeleteTarget(null);
      }
    } finally {
      setDeleting(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    loadStudents(searchQuery);
  };

  const handleDepartmentChange = (value) => {
    setDepartmentFilter(value);
    setCurrentPage(1);
    if (value === 'ALL') {
      searchParams.delete('department');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ department: value }, { replace: true });
    }
  };

  const sortIndicator = (key) => {
    if (sortState.key !== key) return '↕';
    return sortState.direction === 'ascending' ? '↑' : '↓';
  };

  return (
    <section aria-labelledby="students-dir-heading">
      <div className="page-header">
        <div>
          <h2 id="students-dir-heading" className="page-title">Students</h2>
          <p className="page-subtitle">Search, filter, register, and manage enrolled student records.</p>
        </div>
        <button type="button" className="btn" onClick={openCreateModal}>
          + Add Student
        </button>
      </div>

      {successMessage && (
        <div className="status-banner status-success" role="status">
          <span>{successMessage}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSuccessMessage('')}>Dismiss</button>
        </div>
      )}
      {errorMessage && (
        <div className="status-banner status-error" role="alert">
          <span>{errorMessage}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => loadStudents(searchQuery)}>Retry</button>
        </div>
      )}

      <article className="card">
        <div className="toolbar">
          <div role="search">
            <form onSubmit={handleSearchSubmit} className="toolbar-group">
              <label htmlFor="directory-search" className="visually-hidden">Search students by name or email</label>
              <input
                id="directory-search"
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by name, email, or ID..."
                style={{ minWidth: '240px' }}
              />
              <button type="submit" className="btn btn-secondary">Search</button>
              {searchQuery && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setSearchQuery('');
                    setCurrentPage(1);
                    loadStudents('');
                  }}
                >
                  Clear
                </button>
              )}
            </form>
          </div>

          <div className="toolbar-group">
            <label htmlFor="department-filter" className="visually-hidden">Filter by department</label>
            <select
              id="department-filter"
              value={departmentFilter}
              onChange={(e) => handleDepartmentChange(e.target.value)}
            >
              <option value="ALL">All Departments</option>
              {departmentOptions.map((dept) => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>

            <label htmlFor="page-size-select" className="visually-hidden">Rows per page</label>
            <select
              id="page-size-select"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
            >
              <option value={5}>5 per page</option>
              <option value={10}>10 per page</option>
              <option value={20}>20 per page</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div role="status" style={{ padding: '1rem 0' }}>
            <div className="skeleton-line" style={{ width: '100%', height: '38px' }} />
            <div className="skeleton-line" style={{ width: '100%', height: '38px' }} />
            <div className="skeleton-line" style={{ width: '92%', height: '38px' }} />
            <span className="visually-hidden">Loading students...</span>
          </div>
        ) : filteredAndSortedStudents.length === 0 ? (
          <div className="empty-state">
            <h3 style={{ margin: '0 0 0.35rem', fontSize: '1.05rem', color: 'var(--ink)' }}>No matching student records</h3>
            <p style={{ margin: '0 0 1rem' }}>
              {searchQuery || departmentFilter !== 'ALL'
                ? 'Try clearing your search term or selecting a different department.'
                : 'Register your first student to populate the academic directory.'}
            </p>
            <button type="button" className="btn" onClick={openCreateModal}>Register Student</button>
          </div>
        ) : (
          <>
            <div className="table-wrapper" role="region" aria-labelledby="students-table-caption" tabIndex={0}>
              <table>
                <caption id="students-table-caption" className="visually-hidden">
                  Student Directory ({filteredAndSortedStudents.length} matching records)
                </caption>
                <thead>
                  <tr>
                    <th scope="col" className="th-sortable" aria-sort={sortState.key === 'studentId' ? sortState.direction : undefined}>
                      <button type="button" className="sort-btn" aria-description="Sortable" onClick={() => toggleSort('studentId')}>
                        <span>ID</span>
                        <span aria-hidden="true">{sortIndicator('studentId')}</span>
                      </button>
                    </th>
                    <th scope="col" className="th-sortable" aria-sort={sortState.key === 'studentName' ? sortState.direction : undefined}>
                      <button type="button" className="sort-btn" aria-description="Sortable" onClick={() => toggleSort('studentName')}>
                        <span>Student Name</span>
                        <span aria-hidden="true">{sortIndicator('studentName')}</span>
                      </button>
                    </th>
                    <th scope="col" className="th-sortable" aria-sort={sortState.key === 'department' ? sortState.direction : undefined}>
                      <button type="button" className="sort-btn" aria-description="Sortable" onClick={() => toggleSort('department')}>
                        <span>Department</span>
                        <span aria-hidden="true">{sortIndicator('department')}</span>
                      </button>
                    </th>
                    <th scope="col">Email</th>
                    <th scope="col" className="th-sortable" aria-sort={sortState.key === 'marks' ? sortState.direction : undefined}>
                      <button type="button" className="sort-btn" aria-description="Sortable" onClick={() => toggleSort('marks')}>
                        <span>Marks</span>
                        <span aria-hidden="true">{sortIndicator('marks')}</span>
                      </button>
                    </th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedStudents.map((student) => {
                    const numericMarks = Number(student.marks);
                    return (
                      <tr key={student.studentId}>
                        <td className="num-cell">#{student.studentId}</td>
                        <th scope="row">{student.studentName}</th>
                        <td>{student.department}</td>
                        <td>{student.email}</td>
                        <td className="num-cell">
                          <span className={`badge ${numericMarks >= 85 ? 'badge-pass' : numericMarks >= 40 ? '' : 'badge-fail'}`}>
                            {student.marks}%
                          </span>
                        </td>
                        <td>
                          <div className="btn-row">
                            <Link
                              to={`/api-students/${student.studentId}`}
                              className="btn btn-secondary btn-sm"
                              aria-label={`Open profile page for ${student.studentName}`}
                            >
                              Profile
                            </Link>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              aria-label={`View details for ${student.studentName}`}
                              onClick={() => openDetailsModal(student)}
                            >
                              Quick View
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              aria-label={`Edit ${student.studentName}`}
                              onClick={() => openEditModal(student)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              aria-label={`Delete ${student.studentName}`}
                              onClick={() => openDeleteModal(student)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="pagination-bar">
              <span>
                Showing {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filteredAndSortedStudents.length)} of{' '}
                {filteredAndSortedStudents.length} student(s)
              </span>
              <div className="btn-row">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </button>
                <span>Page {safePage} of {totalPages}</span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </article>

      {/* Create / Edit Student Modal */}
      <dialog ref={formDialogRef} className="portal-dialog" aria-labelledby="student-form-dialog-title">
        <div className="dialog-header">
          <h1 id="student-form-dialog-title" className="dialog-title">
            {editingId != null ? `Edit Student #${editingId}` : 'Register New Student'}
          </h1>
          <button type="button" className="btn btn-secondary btn-sm" onClick={closeFormModal} aria-label="Close student form">
            Close
          </button>
        </div>
        <form onSubmit={handleSubmit} noValidate>
          <div className="dialog-body">
            <div className="form-group">
              <label htmlFor="student-form-studentName">Student Name *</label>
              <input
                id="student-form-studentName"
                name="studentName"
                type="text"
                autoComplete="name"
                autoFocus={formOpen}
                value={formState.studentName}
                onChange={handleFieldChange}
                onBlur={handleFieldBlur}
                className={touched.studentName && fieldErrors.studentName ? 'input-invalid' : ''}
                aria-invalid={Boolean(touched.studentName && fieldErrors.studentName)}
                aria-describedby={touched.studentName && fieldErrors.studentName ? 'err-studentName' : undefined}
                required
              />
              {touched.studentName && fieldErrors.studentName && (
                <p id="err-studentName" className="error-text">{fieldErrors.studentName}</p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="student-form-department">Department *</label>
              <input
                id="student-form-department"
                name="department"
                list="studenthub-departments-list"
                type="text"
                value={formState.department}
                onChange={handleFieldChange}
                onBlur={handleFieldBlur}
                className={touched.department && fieldErrors.department ? 'input-invalid' : ''}
                aria-invalid={Boolean(touched.department && fieldErrors.department)}
                required
              />
              <datalist id="studenthub-departments-list">
                {departmentOptions.map((dept) => (
                  <option key={dept} value={dept} />
                ))}
              </datalist>
              {touched.department && fieldErrors.department && (
                <p className="error-text">{fieldErrors.department}</p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="student-form-email">Email Address *</label>
              <span id="hint-email" className="form-hint">Format: name@studenthub.edu</span>
              <input
                id="student-form-email"
                name="email"
                type="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                value={formState.email}
                onChange={handleFieldChange}
                onBlur={handleFieldBlur}
                className={touched.email && fieldErrors.email ? 'input-invalid' : ''}
                aria-invalid={Boolean(touched.email && fieldErrors.email)}
                aria-describedby={touched.email && fieldErrors.email ? 'hint-email err-email' : 'hint-email'}
                required
              />
              {touched.email && fieldErrors.email && (
                <p id="err-email" className="error-text">{fieldErrors.email}</p>
              )}
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="student-form-marks">Marks (0–100) *</label>
              <input
                id="student-form-marks"
                name="marks"
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={formState.marks}
                onChange={handleFieldChange}
                onBlur={handleFieldBlur}
                className={touched.marks && fieldErrors.marks ? 'input-invalid' : ''}
                aria-invalid={Boolean(touched.marks && fieldErrors.marks)}
                required
              />
              {touched.marks && fieldErrors.marks && (
                <p className="error-text">{fieldErrors.marks}</p>
              )}
            </div>
          </div>
          <div className="dialog-footer">
            <button type="button" className="btn btn-secondary" onClick={closeFormModal}>
              Cancel
            </button>
            <button type="submit" className="btn" disabled={submitting}>
              {submitting ? 'Saving...' : editingId != null ? 'Save Changes' : 'Register Student'}
            </button>
          </div>
        </form>
      </dialog>

      {/* View Student Details Modal */}
      <dialog ref={detailsDialogRef} className="portal-dialog" aria-labelledby="student-detail-dialog-title">
        <div className="dialog-header">
          <h1 id="student-detail-dialog-title" className="dialog-title">
            {detailStudent ? detailStudent.studentName : 'Student Profile'}
          </h1>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => closeNativeDialog(detailsDialogRef.current)}
          >
            Close
          </button>
        </div>
        <div className="dialog-body">
          {detailStudent && (
            <>
              <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.85rem', marginTop: 0 }}>
                <div>
                  <dt style={{ fontSize: '0.78rem', color: 'var(--ink-subtle)', fontWeight: 600 }}>Student ID</dt>
                  <dd style={{ margin: 0, fontWeight: 600 }}>#{detailStudent.studentId}</dd>
                </div>
                <div>
                  <dt style={{ fontSize: '0.78rem', color: 'var(--ink-subtle)', fontWeight: 600 }}>Department</dt>
                  <dd style={{ margin: 0, fontWeight: 600 }}>{detailStudent.department}</dd>
                </div>
                <div>
                  <dt style={{ fontSize: '0.78rem', color: 'var(--ink-subtle)', fontWeight: 600 }}>Email</dt>
                  <dd style={{ margin: 0 }}>{detailStudent.email}</dd>
                </div>
                <div>
                  <dt style={{ fontSize: '0.78rem', color: 'var(--ink-subtle)', fontWeight: 600 }}>Overall Marks</dt>
                  <dd style={{ margin: 0 }}>
                    <span className={`badge ${Number(detailStudent.marks) >= 40 ? 'badge-pass' : 'badge-fail'}`}>
                      {detailStudent.marks}%
                    </span>
                  </dd>
                </div>
              </dl>

              <h2 style={{ fontSize: '0.95rem', marginBottom: '0.5rem' }}>Enrolled Course Grades</h2>
              {detailLoading ? (
                <p style={{ color: 'var(--ink-muted)', margin: 0 }}>Loading course transcript...</p>
              ) : detailGrades.length === 0 ? (
                <p style={{ color: 'var(--ink-muted)', margin: 0 }}>No course grade records linked to this student yet.</p>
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
                      {detailGrades.map((entry) => (
                        <tr key={entry.marksId}>
                          <th scope="row">
                            {entry.course?.courseCode} — {entry.course?.courseTitle}
                          </th>
                          <td className="num-cell">{entry.course?.credits ?? '—'}</td>
                          <td className="num-cell">
                            <span className="badge badge-pass">{entry.score}%</span>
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
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => closeNativeDialog(detailsDialogRef.current)}
          >
            Done
          </button>
        </div>
      </dialog>

      {/* Delete Confirmation Modal */}
      <dialog ref={deleteDialogRef} className="portal-dialog" aria-labelledby="delete-confirm-title">
        <div className="dialog-header">
          <h1 id="delete-confirm-title" className="dialog-title">Remove Student Record?</h1>
        </div>
        <div className="dialog-body">
          <p style={{ margin: 0 }}>
            This will permanently remove <strong>{deleteTarget?.studentName}</strong> ({deleteTarget?.email}) from the Student Directory.
          </p>
        </div>
        <div className="dialog-footer">
          <button
            type="button"
            className="btn btn-secondary"
            autoFocus
            onClick={() => {
              closeNativeDialog(deleteDialogRef.current);
              setDeleteTarget(null);
            }}
          >
            Cancel
          </button>
          <button type="button" className="btn btn-danger" disabled={deleting} onClick={confirmDelete}>
            {deleting ? 'Deleting...' : 'Delete Student'}
          </button>
        </div>
      </dialog>
    </section>
  );
}
