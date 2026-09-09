import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const hasRole = user?.roles?.some((role) => allowedRoles.includes(role));
    if (!hasRole) {
      // Redirect to role appropriate homepage
      if (user?.roles?.includes('ROLE_ADMIN')) return <Navigate to="/admin-dashboard" replace />;
      if (user?.roles?.includes('ROLE_STAFF')) return <Navigate to="/staff-dashboard" replace />;
      return <Navigate to="/student-dashboard" replace />;
    }
  }

  return children;
}
