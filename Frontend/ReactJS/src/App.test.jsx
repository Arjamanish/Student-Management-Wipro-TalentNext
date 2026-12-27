import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../07-context-router/AuthContext.jsx';
import { authApi, courseApi, marksApi, studentApi } from '../09-rest-api-integration/studentApi.js';
import { AppRoutes } from './App.jsx';

const MOCK_ADVISOR = {
  advisorId: 1,
  fullName: 'Dr. Ananya Kulkarni',
  email: 'advisor@studenthub.edu',
  role: 'ACADEMIC_ADVISOR',
  department: 'Computer Science',
  sessionExpiresAt: '2026-12-28T12:00:00Z'
};

const MOCK_STUDENTS = [
  { studentId: 1, studentName: 'Aarav Kulkarni', department: 'Computer Science', email: 'aarav@studenthub.edu', marks: 88.5 },
  { studentId: 2, studentName: 'Meera Nair', department: 'Information Technology', email: 'meera@studenthub.edu', marks: 92.0 },
  { studentId: 3, studentName: 'Karan Mehta', department: 'Electronics', email: 'karan@studenthub.edu', marks: 34.0 }
];

const MOCK_COURSES = [
  { courseId: 1, courseCode: 'CS301', courseTitle: 'Spring Boot & Microservices', credits: 4, department: 'Computer Science' },
  { courseId: 2, courseCode: 'IT305', courseTitle: 'Enterprise TypeScript Systems', credits: 3, department: 'Information Technology' }
];

const MOCK_MARKS = [
  { marksId: 1, studentId: 1, courseId: 1, score: 88.5 }
];

beforeEach(() => {
  vi.spyOn(authApi, 'getSession').mockRejectedValue(new Error('Guest'));
  vi.spyOn(authApi, 'logout').mockResolvedValue({ message: 'Signed out' });
  vi.spyOn(studentApi, 'getAll').mockResolvedValue(MOCK_STUDENTS);
  vi.spyOn(studentApi, 'getById').mockResolvedValue(MOCK_STUDENTS[0]);
  vi.spyOn(courseApi, 'getAll').mockResolvedValue(MOCK_COURSES);
  vi.spyOn(marksApi, 'getAll').mockResolvedValue(MOCK_MARKS);
  vi.spyOn(marksApi, 'getStudentDetails').mockResolvedValue([
    { marksId: 1, student: MOCK_STUDENTS[0], course: MOCK_COURSES[0], score: 88.5 }
  ]);
});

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

describe('StudentHub Academic Portal (ReactJS)', () => {
  it('opens StudentHub home dashboard directly by default and shows Advisors Login button', async () => {
    renderAt('/');
    await waitFor(() => expect(screen.getByText('Students Requiring Attention')).toBeInTheDocument());
    expect(screen.getByText('StudentHub Academic Overview')).toBeInTheDocument();
    expect(screen.getByText('Students & Average Marks by Department')).toBeInTheDocument();
    expect(screen.getAllByText(/Advisors Login/i).length).toBeGreaterThanOrEqual(1);

    // Filter standing tier interactively
    fireEvent.click(screen.getByRole('button', { name: /Needs Attention/i }));
    expect(screen.getByText(/Filtered Cohort \(attention\)/i)).toBeInTheDocument();

    const sidebarText = document.querySelector('#portal-sidebar')?.textContent || '';
    expect(sidebarText).toContain('Advisors Login');
    expect(sidebarText).not.toMatch(/M2:|M3:|M4:|M5:|M6:|M7:|M8:|M9:|Wipro TalentNext/i);
  });

  it('protects Advisor Workspace & Account Settings routes and signs in via backend session API', async () => {
    vi.spyOn(authApi, 'login').mockResolvedValue(MOCK_ADVISOR);

    renderAt('/dashboard');
    await waitFor(() => expect(screen.getByRole('button', { name: /Sign In to Workspace/i })).toBeInTheDocument());

    fireEvent.change(screen.getByLabelText(/Institutional Email/i), { target: { value: 'advisor@studenthub.edu' } });
    fireEvent.change(screen.getByLabelText(/^Password/i), { target: { value: 'ValidPass123' } });
    fireEvent.click(screen.getByRole('button', { name: /Sign In to Workspace/i }));

    await waitFor(() => expect(screen.getByText('Advisor Cohort Summary')).toBeInTheDocument());
    expect(authApi.login).toHaveBeenCalledWith({
      email: 'advisor@studenthub.edu',
      password: 'ValidPass123',
      rememberMe: false
    });

    // Open advisor menu -> Sign Out confirmation dialog
    fireEvent.click(screen.getByRole('button', { name: /Dr\. Ananya Kulkarni/i }));
    fireEvent.click(screen.getAllByRole('button', { name: /^Sign Out$/i })[0]);
    expect(screen.getByText(/Sign Out of Advisor Workspace\?/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Confirm Sign Out/i }));
    await waitFor(() => expect(authApi.logout).toHaveBeenCalled());
  });

  it('supports Student Directory CRUD, Student Profile route, Performance, and protected Account Settings', async () => {
    vi.spyOn(authApi, 'getSession').mockResolvedValue(MOCK_ADVISOR);
    vi.spyOn(studentApi, 'create').mockResolvedValue({
      studentId: 4, studentName: 'Kavya Sharma', department: 'Information Technology', email: 'kavya@studenthub.edu', marks: 91
    });
    vi.spyOn(authApi, 'updateProfile').mockResolvedValue({ ...MOCK_ADVISOR, fullName: 'Dr. Ananya S. Kulkarni' });

    renderAt('/api-students');
    await waitFor(() => expect(screen.getByText('Aarav Kulkarni')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /\+ Add Student/i }));
    fireEvent.change(screen.getByLabelText(/Student Name \*/i), { target: { value: 'Kavya Sharma' } });
    fireEvent.change(screen.getByLabelText(/Department \*/i), { target: { value: 'Information Technology' } });
    fireEvent.change(screen.getByLabelText(/Email Address \*/i), { target: { value: 'kavya@studenthub.edu' } });
    fireEvent.change(screen.getByLabelText(/Marks \(0–100\) \*/i), { target: { value: '91' } });
    fireEvent.click(screen.getByRole('button', { name: /^Register Student$/i }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Registered Kavya Sharma'));
    cleanup();

    renderAt('/api-students/1');
    await waitFor(() => expect(screen.getByText(/Course Enrollments & Grades/i)).toBeInTheDocument());
    expect(screen.getByText('CS301')).toBeInTheDocument();
    cleanup();

    renderAt('/performance');
    await waitFor(() => expect(screen.getByText('Karan Mehta')).toBeInTheDocument());
    cleanup();

    renderAt('/settings');
    await waitFor(() => expect(screen.getByLabelText(/Full Name \*/i)).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText(/Full Name \*/i), { target: { value: 'Dr. Ananya S. Kulkarni' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Profile Changes/i }));
    await waitFor(() => expect(authApi.updateProfile).toHaveBeenCalled());
  });

  it('preserves cohort components, calculator, advisor notes, and intake form validation', async () => {
    renderAt('/components');
    expect(screen.getAllByText('Aarav Kulkarni').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Meera Nair')).toBeInTheDocument();
    cleanup();

    renderAt('/props-state');
    fireEvent.click(screen.getByRole('button', { name: /Increment/i }));
    expect(screen.getByTestId('counter-value')).toHaveTextContent('1');
    expect(screen.getByTestId('marks-summary')).toHaveTextContent('Total: 253');
    cleanup();

    renderAt('/events-lifecycle');
    fireEvent.change(screen.getByLabelText(/Advisor Note/i), { target: { value: 'Strong Spring Boot lab work' } });
    fireEvent.click(screen.getByRole('button', { name: /Submit Note/i }));
    expect(screen.getByText('Strong Spring Boot lab work')).toBeInTheDocument();
    cleanup();

    renderAt('/forms');
    fireEvent.change(screen.getByLabelText(/Student Name/i), { target: { value: 'Ananya Verma' } });
    fireEvent.change(screen.getByLabelText(/Roll Number/i), { target: { value: 'CS-109' } });
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'ananya@studenthub.edu' } });
    fireEvent.change(screen.getByLabelText(/Department/i), { target: { value: 'Computer Science' } });
    fireEvent.click(screen.getByLabelText('Female'));
    fireEvent.click(screen.getByRole('button', { name: /Register Student/i }));
    expect(screen.getByTestId('submitted-student-card')).toHaveTextContent('Ananya Verma');
    await waitFor(() => expect(authApi.getSession).toHaveBeenCalled());
  });
});
