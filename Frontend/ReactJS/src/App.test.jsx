import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../07-context-router/AuthContext.jsx';
import { studentApi } from '../09-rest-api-integration/studentApi.js';
import { AppRoutes } from './App.jsx';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function renderAt(route) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[route]}>
        <AppRoutes />
      </MemoryRouter>
    </AuthProvider>
  );
}

describe('StudentHub ReactJS Lab', () => {
  it('renders Module 1 Welcome and Module 2 StudentList', () => {
    renderAt('/');
    expect(screen.getByText(/Welcome to StudentHub/i)).toBeInTheDocument();
    cleanup();

    renderAt('/components');
    expect(screen.getAllByText('Aarav Kulkarni').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Meera Nair')).toBeInTheDocument();
  });

  it('computes counter and marks calculator in Module 3', () => {
    renderAt('/props-state');
    fireEvent.click(screen.getByRole('button', { name: /Increment/i }));
    expect(screen.getByTestId('counter-value')).toHaveTextContent('1');
    expect(screen.getByTestId('marks-summary')).toHaveTextContent('Total: 253');
    expect(screen.getByTestId('marks-summary')).toHaveTextContent('Pass');
  });

  it('handles Events, Refs, and Lifecycle in Module 4', () => {
    renderAt('/events-lifecycle');
    const input = screen.getByLabelText(/Advisor Note/i);
    fireEvent.change(input, { target: { value: 'Strong Spring Boot lab work' } });
    fireEvent.click(screen.getByRole('button', { name: /Submit Note/i }));
    expect(screen.getByText('Strong Spring Boot lab work')).toBeInTheDocument();
  });

  it('validates and submits StudentRegistrationForm in Module 5', () => {
    renderAt('/forms');
    fireEvent.change(screen.getByLabelText(/Student Name/i), { target: { value: 'Ananya Verma' } });
    fireEvent.change(screen.getByLabelText(/Roll Number/i), { target: { value: 'CS-109' } });
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'ananya@studenthub.edu' } });
    fireEvent.change(screen.getByLabelText(/Department/i), { target: { value: 'Computer Science' } });
    fireEvent.click(screen.getByLabelText('Female'));
    fireEvent.click(screen.getByRole('button', { name: /Register Student/i }));

    expect(screen.getByTestId('submitted-student-card')).toHaveTextContent('Ananya Verma');
    expect(screen.getByTestId('submitted-student-card')).toHaveTextContent('CS-109');
  });

  it('renders Module 6 HOC and Render Props', () => {
    renderAt('/hoc-render-props');
    expect(screen.getByText(/HOC: withLogger\(StudentList\)/i)).toBeInTheDocument();
    expect(screen.getByText(/HOC: withLogger\(CourseList\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Render Props Example/i)).toBeInTheDocument();
  });

  it('redirects unauthenticated users from /dashboard to /login and signs in', () => {
    renderAt('/dashboard');
    expect(screen.getByText(/StudentHub Sign In/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^Sign In$/i }));
    expect(screen.getByText(/Protected Student Dashboard/i)).toBeInTheDocument();
  });

  it('renders Module 8 Nested & Dynamic student route', () => {
    renderAt('/nested-students/102');
    expect(screen.getByText(/Dynamic Route Profile — ID 102/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Meera Nair/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('meera.nair@studenthub.edu')).toBeInTheDocument();
  });

  it('loads and creates students in Module 9 REST Integration', async () => {
    const mockStudents = [
      { studentId: 1, studentName: 'Aarav Kulkarni', department: 'Computer Science', email: 'aarav@studenthub.edu', marks: 88.5 }
    ];
    vi.spyOn(studentApi, 'getAll').mockResolvedValue(mockStudents);
    vi.spyOn(studentApi, 'create').mockResolvedValue({
      studentId: 2, studentName: 'Kavya Sharma', department: 'IT', email: 'kavya@studenthub.edu', marks: 91
    });

    renderAt('/api-students');
    await waitFor(() => expect(screen.getByText('Aarav Kulkarni')).toBeInTheDocument());

    fireEvent.change(screen.getByLabelText(/Student Name/i), { target: { value: 'Kavya Sharma' } });
    fireEvent.change(screen.getByLabelText(/Department/i), { target: { value: 'IT' } });
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'kavya@studenthub.edu' } });
    fireEvent.change(screen.getByLabelText(/Marks/i), { target: { value: '91' } });
    fireEvent.click(screen.getByRole('button', { name: /Create Student/i }));

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Registered Kavya Sharma'));
  });
});
