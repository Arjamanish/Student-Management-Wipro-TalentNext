import React, { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from '../02-components-jsx/Footer.jsx';
import { Header } from '../02-components-jsx/Header.jsx';
import { StudentList } from '../02-components-jsx/StudentList.jsx';
import { PropsAndStateDemo } from '../03-props-state/PropsAndStateDemo.jsx';
import { EventsRefsLifecycleDemo } from '../04-events-refs-lifecycle/EventsRefsLifecycleDemo.jsx';
import { StudentRegistrationForm } from '../05-forms-validation/StudentRegistrationForm.jsx';
import { HocAndRenderPropsDemo } from '../06-hoc-render-props/HocAndRenderPropsDemo.jsx';
import { AuthProvider } from '../07-context-router/AuthContext.jsx';
import { ProtectedRoute } from '../07-context-router/ProtectedRoute.jsx';
import {
  AboutPage,
  LoginPage,
  StudentDashboardPage,
  StudentPage
} from '../07-context-router/Pages.jsx';
import {
  DynamicStudentDetail,
  NestedStudentOverview,
  NestedStudentsLayout
} from '../08-nested-routing-nodejs/NestedRoutingDemo.jsx';
import { StudentRestIntegration } from '../09-rest-api-integration/StudentRestIntegration.jsx';
import { SidebarNav } from './components/SidebarNav.jsx';
import { AccountSettingsPage } from './pages/AccountSettingsPage.jsx';
import { CoursesCatalogPage } from './pages/CoursesCatalogPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { DepartmentsPage } from './pages/DepartmentsPage.jsx';
import { EnrollmentsPage } from './pages/EnrollmentsPage.jsx';
import { PerformancePage } from './pages/PerformancePage.jsx';
import { ReportsPage } from './pages/ReportsPage.jsx';
import { StudentProfilePage } from './pages/StudentProfilePage.jsx';

const ROUTE_META = {
  '/': { title: 'Dashboard', subtitle: 'StudentHub academic overview & interactive analytics' },
  '/api-students': { title: 'Students Directory', subtitle: 'Search, register, and manage student profiles' },
  '/courses': { title: 'Course Catalog', subtitle: 'Curriculum offerings, credits, and rosters' },
  '/departments': { title: 'Departments', subtitle: 'Departmental student & course metrics' },
  '/enrollments': { title: 'Enrollments & Grades', subtitle: 'Course grade entry and transcripts' },
  '/performance': { title: 'Academic Performance', subtitle: 'Threshold intervention & course standings' },
  '/reports': { title: 'Academic Reports', subtitle: 'Cohort standing distribution & GPA simulator' },
  '/settings': { title: 'Account Settings', subtitle: 'Advisor profile & password security' },
  '/dashboard': { title: 'Advisor Workspace', subtitle: 'Protected advisor cohort watchlist & honors review' }
};

export function AppRoutes() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  if (location.pathname === '/login') {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    );
  }

  const isProfilePath = location.pathname.startsWith('/api-students/');
  const meta = isProfilePath
    ? { title: 'Student Profile', subtitle: 'Individual academic record & course transcript' }
    : ROUTE_META[location.pathname] || {
        title: 'StudentHub Portal',
        subtitle: 'Academic Records & Enrollment Management'
      };

  return (
    <div className="portal-shell">
      <a href="#main-content" className="skip-link visually-hidden">Skip to main content</a>
      <SidebarNav isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="portal-workspace">
        <Header
          title={meta.title}
          subtitle={meta.subtitle}
          menuOpen={sidebarOpen}
          onMenuToggle={() => setSidebarOpen((open) => !open)}
        />

        <main id="main-content" tabIndex={-1} className="portal-main">
          <Routes>
            {/* Open StudentHub Portal Home & Academic Pages */}
            <Route path="/" element={<DashboardPage />} />
            <Route path="/api-students" element={<StudentRestIntegration />} />
            <Route path="/api-students/:id" element={<StudentProfilePage />} />
            <Route path="/courses" element={<CoursesCatalogPage />} />
            <Route path="/departments" element={<DepartmentsPage />} />
            <Route path="/enrollments" element={<EnrollmentsPage />} />
            <Route path="/performance" element={<PerformancePage />} />
            <Route path="/reports" element={<ReportsPage />} />

            {/* Protected Advisor-Only Workspace Routes */}
            <Route path="/dashboard" element={<ProtectedRoute><StudentDashboardPage /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><AccountSettingsPage /></ProtectedRoute>} />

            {/* Preserved syllabus routes without exposing syllabus labels in product navigation */}
            <Route path="/components" element={<StudentList />} />
            <Route path="/props-state" element={<PropsAndStateDemo />} />
            <Route path="/events-lifecycle" element={<EventsRefsLifecycleDemo />} />
            <Route path="/forms" element={<StudentRegistrationForm />} />
            <Route path="/hoc-render-props" element={<HocAndRenderPropsDemo />} />
            <Route path="/students" element={<StudentPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/nested-students" element={<NestedStudentsLayout />}>
              <Route index element={<NestedStudentOverview />} />
              <Route path=":studentId" element={<DynamicStudentDetail />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
