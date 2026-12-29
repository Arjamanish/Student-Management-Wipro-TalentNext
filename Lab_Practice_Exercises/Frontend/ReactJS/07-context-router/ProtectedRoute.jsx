import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';

export function ProtectedRoute({ children }) {
  const { isAuthenticated, loadingSession } = useAuth();
  const location = useLocation();

  if (loadingSession) {
    return (
      <section className="card" role="status" aria-live="polite" style={{ maxWidth: '460px', margin: '3rem auto', textAlign: 'center' }}>
        <p style={{ margin: 0, fontWeight: 600 }}>Verifying advisor session...</p>
      </section>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }
  return children;
}
