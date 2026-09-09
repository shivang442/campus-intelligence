import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCurrentUser } from './store/authSlice';

// Components
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import CreateComplaint from './pages/CreateComplaint';
import ComplaintDetails from './pages/ComplaintDetails';
import MyComplaints from './pages/MyComplaints';
import StaffDashboard from './pages/StaffDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AllComplaints from './pages/AllComplaints';
import DuplicateReview from './pages/DuplicateReview';
import MasterIncidents from './pages/MasterIncidents';
import SlaMonitoring from './pages/SlaMonitoring';
import UserManagement from './pages/UserManagement';
import NotificationsPage from './pages/NotificationsPage';
import ProfilePage from './pages/ProfilePage';

import { ToastProvider } from './context/ToastContext';

export default function App() {
  const dispatch = useDispatch();
  const { isAuthenticated, token } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token) {
      dispatch(fetchCurrentUser());
    }
  }, [dispatch, token]);

  return (
    <ToastProvider>
      <Router>
        <Routes>
        {/* Public Auth Routes */}
        <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" replace />} />
        <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/" replace />} />

        {/* Protected Dashboard Layout */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
                <Sidebar />
                <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                  <Navbar />
                  <main className="flex-1 overflow-y-auto p-6">
                    <Routes>
                      {/* Default Root Redirect */}
                      <Route path="/" element={<HomeRedirect />} />

                      {/* Student Routes */}
                      <Route path="/student-dashboard" element={<ProtectedRoute allowedRoles={['ROLE_STUDENT']}><StudentDashboard /></ProtectedRoute>} />
                      <Route path="/create-complaint" element={<ProtectedRoute allowedRoles={['ROLE_STUDENT', 'ROLE_ADMIN']}><CreateComplaint /></ProtectedRoute>} />
                      <Route path="/my-complaints" element={<ProtectedRoute allowedRoles={['ROLE_STUDENT']}><MyComplaints /></ProtectedRoute>} />

                      {/* Staff Routes */}
                      <Route path="/staff-dashboard" element={<ProtectedRoute allowedRoles={['ROLE_STAFF']}><StaffDashboard /></ProtectedRoute>} />

                      {/* Admin Routes */}
                      <Route path="/admin-dashboard" element={<ProtectedRoute allowedRoles={['ROLE_ADMIN']}><AdminDashboard /></ProtectedRoute>} />
                      <Route path="/all-complaints" element={<ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_STAFF']}><AllComplaints /></ProtectedRoute>} />
                      <Route path="/duplicate-review" element={<ProtectedRoute allowedRoles={['ROLE_ADMIN']}><DuplicateReview /></ProtectedRoute>} />
                      <Route path="/master-incidents" element={<ProtectedRoute allowedRoles={['ROLE_ADMIN']}><MasterIncidents /></ProtectedRoute>} />
                      <Route path="/sla-monitoring" element={<ProtectedRoute allowedRoles={['ROLE_ADMIN']}><SlaMonitoring /></ProtectedRoute>} />
                      <Route path="/user-management" element={<ProtectedRoute allowedRoles={['ROLE_ADMIN']}><UserManagement /></ProtectedRoute>} />

                      {/* Common Shared Routes */}
                      <Route path="/complaint/:id" element={<ComplaintDetails />} />
                      <Route path="/notifications" element={<NotificationsPage />} />
                      <Route path="/profile" element={<ProfilePage />} />

                      {/* Fallback */}
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </main>
                </div>
              </div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
    </ToastProvider>
  );
}

function HomeRedirect() {
  const { user } = useSelector((state) => state.auth);
  const roles = user?.roles || [];
  if (roles.includes('ROLE_ADMIN')) return <Navigate to="/admin-dashboard" replace />;
  if (roles.includes('ROLE_STAFF')) return <Navigate to="/staff-dashboard" replace />;
  return <Navigate to="/student-dashboard" replace />;
}
