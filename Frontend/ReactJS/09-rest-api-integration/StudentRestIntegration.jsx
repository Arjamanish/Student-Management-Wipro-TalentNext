import React, { useCallback, useEffect, useState } from 'react';
import { studentApi } from './studentApi.js';

const EMPTY_FORM = { studentName: '', department: 'Computer Science', email: '', marks: '' };

export function StudentRestIntegration() {
  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [formState, setFormState] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const loadStudents = useCallback(async (query = '') => {
    setLoading(true);
    setErrorMessage('');
    try {
      const data = await studentApi.getAll(query);
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message ||
          `Unable to reach StudentHub API (${studentApi.getBaseUrl()}). Start the Spring Boot backend or API Gateway.`
      );
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStudents('');
  }, [loadStudents]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const payload = {
      studentName: formState.studentName.trim(),
      department: formState.department.trim(),
      email: formState.email.trim(),
      marks: Number(formState.marks)
    };

    if (!payload.studentName || !payload.email || Number.isNaN(payload.marks) || payload.marks < 0 || payload.marks > 100) {
      setErrorMessage('Provide valid student name, email, and marks between 0 and 100.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingId != null) {
        await studentApi.update(editingId, payload);
        setSuccessMessage(`Updated student #${editingId} (${payload.studentName}).`);
      } else {
        const created = await studentApi.create(payload);
        setSuccessMessage(`Registered ${created.studentName} (ID: ${created.studentId}).`);
      }
      setFormState(EMPTY_FORM);
      setEditingId(null);
      await loadStudents(searchQuery);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to save student record.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (student) => {
    setEditingId(student.studentId);
    setFormState({
      studentName: student.studentName,
      department: student.department,
      email: student.email,
      marks: String(student.marks)
    });
    setSuccessMessage('');
    setErrorMessage('');
  };

  const handleDelete = async (id, name) => {
    setErrorMessage('');
    setSuccessMessage('');
    try {
      await studentApi.remove(id);
      setSuccessMessage(`Deleted student #${id} (${name}).`);
      if (editingId === id) {
        setEditingId(null);
        setFormState(EMPTY_FORM);
      }
      await loadStudents(searchQuery);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to delete student.');
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadStudents(searchQuery);
  };

  return (
    <section>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Module 9: Spring Boot REST API Integration (Axios)</h2>
        <p style={{ marginBottom: 0 }}>
          Configured via <code>VITE_API_BASE_URL</code> (current endpoint: <code>{studentApi.getBaseUrl()}</code>).
        </p>
      </div>

      {successMessage && (
        <div className="status-banner status-success" role="status">{successMessage}</div>
      )}
      {errorMessage && (
        <div className="status-banner status-error" role="alert">{errorMessage}</div>
      )}

      <div className="grid-cards" style={{ alignItems: 'start' }}>
        <article className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ marginTop: 0 }}>{editingId != null ? `Update Student #${editingId}` : 'Register Student'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="api-name">Student Name *</label>
              <input
                id="api-name"
                type="text"
                value={formState.studentName}
                onChange={(e) => setFormState((prev) => ({ ...prev, studentName: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="api-dept">Department *</label>
              <input
                id="api-dept"
                type="text"
                value={formState.department}
                onChange={(e) => setFormState((prev) => ({ ...prev, department: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="api-email">Email *</label>
              <input
                id="api-email"
                type="email"
                value={formState.email}
                onChange={(e) => setFormState((prev) => ({ ...prev, email: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="api-marks">Marks (0–100) *</label>
              <input
                id="api-marks"
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={formState.marks}
                onChange={(e) => setFormState((prev) => ({ ...prev, marks: e.target.value }))}
                required
              />
            </div>
            <div className="btn-row">
              <button type="submit" className="btn" disabled={submitting}>
                {submitting ? 'Saving...' : editingId != null ? 'Update Student' : 'Create Student'}
              </button>
              {editingId != null && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setEditingId(null);
                    setFormState(EMPTY_FORM);
                  }}
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </article>

        <article className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ marginTop: 0 }}>Student Directory</h3>
          <search>
            <form onSubmit={handleSearchSubmit} className="btn-row" style={{ marginBottom: '1rem', alignItems: 'flex-end' }}>
              <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                <label htmlFor="api-search">Search students</label>
                <input
                  id="api-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by name or department..."
                />
              </div>
              <button type="submit" className="btn">Search</button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSearchQuery('');
                  loadStudents('');
                }}
              >
                Reset
              </button>
            </form>
          </search>

          {loading ? (
            <p role="status">Loading student records...</p>
          ) : students.length === 0 ? (
            <p style={{ color: '#4a5d75' }}>No student records found.</p>
          ) : (
            <div className="table-wrapper" role="region" aria-label="StudentHub API directory" tabIndex={0}>
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Department</th>
                    <th>Marks</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.studentId}>
                      <td>{student.studentId}</td>
                      <th>{student.studentName}</th>
                      <td>{student.department}</td>
                      <td>{student.marks}</td>
                      <td>
                        <div className="btn-row">
                          <button type="button" className="btn btn-secondary" onClick={() => handleEdit(student)}>
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger"
                            onClick={() => handleDelete(student.studentId, student.studentName)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
