import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import ResumeUpload from './pages/ResumeUpload';
import JobRecommendations from './pages/JobRecommendations';
import CareerAssistant from './pages/CareerAssistant';
import MockInterview from './pages/MockInterview';
import RecruiterDashboard from './pages/RecruiterDashboard';

import { 
  LayoutDashboard, User, FileText, Briefcase, MessageSquare, 
  Award, LogOut, ShieldAlert, Sparkles
} from 'lucide-react';

// Protected Route Guard
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: 'var(--bg-primary)' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column', gap: '1rem', backgroundColor: 'var(--bg-primary)' }}>
        <ShieldAlert size={48} style={{ color: 'var(--error-color)' }} />
        <h2>Access Denied</h2>
        <p>You do not have permission to access this page.</p>
        <Link to="/" className="btn btn-primary">Return to Dashboard</Link>
      </div>
    );
  }

  return children;
};

// Sidebar Layout Wrapper
const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isLinkActive = (path) => location.pathname === path;

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <Sparkles style={{ color: 'var(--accent-secondary)' }} />
          <span>FutureHire AI</span>
        </div>

        <nav style={{ flex: 1 }}>
          <ul className="sidebar-menu">
            {user?.role === 'JOB_SEEKER' && (
              <>
                <li className={`sidebar-item ${isLinkActive('/') ? 'active' : ''}`}>
                  <Link to="/">
                    <LayoutDashboard size={18} /> Dashboard
                  </Link>
                </li>
                <li className={`sidebar-item ${isLinkActive('/profile') ? 'active' : ''}`}>
                  <Link to="/profile">
                    <User size={18} /> Profile Details
                  </Link>
                </li>
                <li className={`sidebar-item ${isLinkActive('/resume') ? 'active' : ''}`}>
                  <Link to="/resume">
                    <FileText size={18} /> Resume Diagnostic
                  </Link>
                </li>
                <li className={`sidebar-item ${isLinkActive('/recommendations') ? 'active' : ''}`}>
                  <Link to="/recommendations">
                    <Briefcase size={18} /> Job Recommendations
                  </Link>
                </li>
                <li className={`sidebar-item ${isLinkActive('/career-assistant') ? 'active' : ''}`}>
                  <Link to="/career-assistant">
                    <MessageSquare size={18} /> AI Career Coach
                  </Link>
                </li>
                <li className={`sidebar-item ${isLinkActive('/mock-interview') ? 'active' : ''}`}>
                  <Link to="/mock-interview">
                    <Award size={18} /> Mock Interviews
                  </Link>
                </li>
              </>
            )}

            {user?.role === 'RECRUITER' && (
              <li className={`sidebar-item ${isLinkActive('/recruiter') ? 'active' : ''}`}>
                <Link to="/recruiter">
                  <Briefcase size={18} /> Recruiter Panel
                </Link>
              </li>
            )}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <button onClick={logout} className="btn btn-secondary" style={{ width: '100%', justifyContent: 'flex-start', border: '1px solid rgba(239,68,68,0.2)', color: '#fca5a5' }}>
            <LogOut size={18} /> Log Out
          </button>
        </div>
      </aside>

      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Auth Route */}
          <Route path="/login" element={<Login />} />

          {/* Job Seeker Routes */}
          <Route path="/" element={
            <ProtectedRoute allowedRoles={['JOB_SEEKER']}>
              <DashboardLayout>
                <Dashboard />
              </DashboardLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/profile" element={
            <ProtectedRoute allowedRoles={['JOB_SEEKER']}>
              <DashboardLayout>
                <Profile />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/resume" element={
            <ProtectedRoute allowedRoles={['JOB_SEEKER']}>
              <DashboardLayout>
                <ResumeUpload />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/recommendations" element={
            <ProtectedRoute allowedRoles={['JOB_SEEKER']}>
              <DashboardLayout>
                <JobRecommendations />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/career-assistant" element={
            <ProtectedRoute allowedRoles={['JOB_SEEKER']}>
              <DashboardLayout>
                <CareerAssistant />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          <Route path="/mock-interview" element={
            <ProtectedRoute allowedRoles={['JOB_SEEKER']}>
              <DashboardLayout>
                <MockInterview />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          {/* Recruiter Routes */}
          <Route path="/recruiter" element={
            <ProtectedRoute allowedRoles={['RECRUITER']}>
              <DashboardLayout>
                <RecruiterDashboard />
              </DashboardLayout>
            </ProtectedRoute>
          } />

          {/* Fallback Catch-all redirects */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
