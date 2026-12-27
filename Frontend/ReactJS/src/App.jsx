import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Header } from '../02-components-jsx/Header.jsx';
import { Footer } from '../02-components-jsx/Footer.jsx';
import { StudentList } from '../02-components-jsx/StudentList.jsx';
import { PropsAndStateDemo } from '../03-props-state/PropsAndStateDemo.jsx';
import { EventsRefsLifecycleDemo } from '../04-events-refs-lifecycle/EventsRefsLifecycleDemo.jsx';
import { StudentRegistrationForm } from '../05-forms-validation/StudentRegistrationForm.jsx';
import { HocAndRenderPropsDemo } from '../06-hoc-render-props/HocAndRenderPropsDemo.jsx';
import { AuthProvider } from '../07-context-router/AuthContext.jsx';
import { ProtectedRoute } from '../07-context-router/ProtectedRoute.jsx';
import {
  AboutPage,
  CoursesPage,
  HomePage,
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

export function AppRoutes() {
  return (
    <div className="app-shell">
      <Header />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/components" element={<StudentList />} />
          <Route path="/props-state" element={<PropsAndStateDemo />} />
          <Route path="/events-lifecycle" element={<EventsRefsLifecycleDemo />} />
          <Route path="/forms" element={<StudentRegistrationForm />} />
          <Route path="/hoc-render-props" element={<HocAndRenderPropsDemo />} />
          <Route path="/students" element={<StudentPage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <StudentDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="/nested-students" element={<NestedStudentsLayout />}>
            <Route index element={<NestedStudentOverview />} />
            <Route path=":studentId" element={<DynamicStudentDetail />} />
          </Route>
          <Route path="/api-students" element={<StudentRestIntegration />} />
        </Routes>
      </main>
      <Footer />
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
