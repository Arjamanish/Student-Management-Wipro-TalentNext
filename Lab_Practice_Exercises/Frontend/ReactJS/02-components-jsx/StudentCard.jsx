import React from 'react';

export function StudentCard({ student, onSelect, isSelected = false }) {
  const passed = Number(student.marks) >= 40;

  return (
    <article
      className="card"
      style={{
        marginBottom: 0,
        borderColor: isSelected ? '#2563eb' : undefined,
        borderWidth: isSelected ? '2px' : '1px'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
        <h3 style={{ margin: 0, fontSize: '1.05rem' }}>{student.studentName}</h3>
        <span className={`badge ${passed ? 'badge-pass' : 'badge-fail'}`}>
          {student.marks}%
        </span>
      </div>
      <p style={{ margin: '0.35rem 0', color: '#4a5d75', fontSize: '0.9rem' }}>
        {student.department}
      </p>
      <p style={{ margin: '0 0 0.75rem', fontSize: '0.85rem' }}>{student.email}</p>
      {onSelect && (
        <button type="button" className="btn btn-secondary" onClick={() => onSelect(student)}>
          {isSelected ? 'Selected' : 'View Details'}
        </button>
      )}
    </article>
  );
}
