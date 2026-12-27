import React, { useRef, useState } from 'react';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLL_PATTERN = /^[A-Z]{2,5}-\d{3,4}$/;

export function StudentRegistrationForm() {
  const [formData, setFormData] = useState({
    studentName: '',
    rollNumber: '',
    email: '',
    department: '',
    gender: ''
  });
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [submittedStudent, setSubmittedStudent] = useState(null);

  // Uncontrolled input demonstration using useRef
  const guardianNoteRef = useRef(null);
  const [uncontrolledSummary, setUncontrolledSummary] = useState('');

  const validateField = (name, value) => {
    const trimmed = String(value ?? '').trim();
    if (name === 'studentName' && !trimmed) return 'Student Name is required.';
    if (name === 'rollNumber') {
      if (!trimmed) return 'Roll Number is required.';
      if (!ROLL_PATTERN.test(trimmed)) return 'Use format like CS-101 or WTN-2025.';
    }
    if (name === 'email') {
      if (!trimmed) return 'Email is required.';
      if (!EMAIL_PATTERN.test(trimmed)) return 'Enter a valid email address.';
    }
    if (name === 'department' && !trimmed) return 'Department is required.';
    if (name === 'gender' && !trimmed) return 'Please select a gender.';
    return '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear existing error immediately once input satisfies validation
    if (errors[name]) {
      const nextErr = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: nextErr }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleControlledSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    Object.keys(formData).forEach((key) => {
      const err = validateField(key, formData[key]);
      if (err) nextErrors[key] = err;
    });
    setTouched({ studentName: true, rollNumber: true, email: true, department: true, gender: true });
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      const firstInvalidKey = Object.keys(nextErrors)[0];
      document.getElementById(`reg-${firstInvalidKey}`)?.focus();
      return;
    }

    setSubmittedStudent({
      ...formData,
      guardianNote: guardianNoteRef.current?.value?.trim() || 'None'
    });
  };

  const handleReadUncontrolled = () => {
    const val = guardianNoteRef.current?.value?.trim() || '(empty)';
    setUncontrolledSummary(`Uncontrolled ref value: "${val}"`);
  };

  return (
    <section>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Module 5: Composable Components &amp; Forms</h2>
        <p style={{ marginBottom: 0 }}>
          Controlled Student Registration Form with blur/submit validation plus an uncontrolled `useRef` field.
        </p>
      </div>

      <div className="grid-cards">
        <article className="card" style={{ marginBottom: 0 }}>
          <h3 id="reg-form-title" style={{ marginTop: 0 }}>Student Registration (Controlled)</h3>
          <form onSubmit={handleControlledSubmit} aria-labelledby="reg-form-title" noValidate>
            <div className="form-group">
              <label htmlFor="reg-studentName">Student Name *</label>
              <input
                id="reg-studentName"
                name="studentName"
                type="text"
                autoComplete="name"
                value={formData.studentName}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(touched.studentName && errors.studentName)}
                aria-describedby="err-studentName"
                required
              />
              {touched.studentName && errors.studentName && (
                <p id="err-studentName" className="error-text">{errors.studentName}</p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="reg-rollNumber">Roll Number * (e.g. CS-101)</label>
              <input
                id="reg-rollNumber"
                name="rollNumber"
                type="text"
                autoCorrect="off"
                autoCapitalize="characters"
                spellCheck="false"
                value={formData.rollNumber}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(touched.rollNumber && errors.rollNumber)}
                aria-describedby="err-rollNumber"
                required
              />
              {touched.rollNumber && errors.rollNumber && (
                <p id="err-rollNumber" className="error-text">{errors.rollNumber}</p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="reg-email">Email *</label>
              <input
                id="reg-email"
                name="email"
                type="email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(touched.email && errors.email)}
                aria-describedby="err-email"
                required
              />
              {touched.email && errors.email && (
                <p id="err-email" className="error-text">{errors.email}</p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="reg-department">Department *</label>
              <select
                id="reg-department"
                name="department"
                value={formData.department}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(touched.department && errors.department)}
                aria-describedby="err-department"
                required
              >
                <option value="">-- Select Department --</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Information Technology">Information Technology</option>
                <option value="Electronics">Electronics</option>
                <option value="Mechanical">Mechanical</option>
              </select>
              {touched.department && errors.department && (
                <p id="err-department" className="error-text">{errors.department}</p>
              )}
            </div>

            <fieldset style={{ border: '1px solid #d5dee9', borderRadius: '6px', padding: '0.75rem', marginBottom: '1rem' }}>
              <legend style={{ fontWeight: 600 }}>Gender *</legend>
              <div className="radio-group">
                {['Female', 'Male', 'Other'].map((option) => (
                  <label key={option} className="radio-option" htmlFor={`reg-gender-${option}`}>
                    <input
                      id={`reg-gender-${option}`}
                      type="radio"
                      name="gender"
                      value={option}
                      checked={formData.gender === option}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    {option}
                  </label>
                ))}
              </div>
              {touched.gender && errors.gender && (
                <p id="err-gender" className="error-text">{errors.gender}</p>
              )}
            </fieldset>

            <div className="form-group">
              <label htmlFor="uncontrolled-guardian-note">Guardian / Remarks (Uncontrolled `useRef`)</label>
              <input
                id="uncontrolled-guardian-note"
                ref={guardianNoteRef}
                type="text"
                defaultValue="Hostel Block B"
              />
            </div>

            <div className="btn-row">
              <button type="submit" className="btn">Register Student</button>
              <button type="button" className="btn btn-secondary" onClick={handleReadUncontrolled}>
                Read Uncontrolled Ref
              </button>
            </div>
          </form>
        </article>

        <article className="card" style={{ marginBottom: 0 }}>
          <h3 style={{ marginTop: 0 }}>Submitted Student Details</h3>
          {uncontrolledSummary && (
            <p className="status-banner status-success" role="status">{uncontrolledSummary}</p>
          )}
          {submittedStudent ? (
            <div className="status-banner status-success" role="status" data-testid="submitted-student-card">
              <p style={{ marginTop: 0 }}><strong>Registration Validated &amp; Recorded</strong></p>
              <ul style={{ marginBottom: 0 }}>
                <li><strong>Name:</strong> {submittedStudent.studentName}</li>
                <li><strong>Roll Number:</strong> {submittedStudent.rollNumber}</li>
                <li><strong>Email:</strong> {submittedStudent.email}</li>
                <li><strong>Department:</strong> {submittedStudent.department}</li>
                <li><strong>Gender:</strong> {submittedStudent.gender}</li>
                <li><strong>Uncontrolled Remark:</strong> {submittedStudent.guardianNote}</li>
              </ul>
            </div>
          ) : (
            <p style={{ color: '#4a5d75' }}>
              Complete and submit the form to display the validated StudentHub registration summary.
            </p>
          )}
        </article>
      </div>
    </section>
  );
}
