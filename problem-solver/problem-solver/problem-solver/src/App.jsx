import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout/Layout';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register'; //

// User Pages
import UserDashboard from './pages/User/UserDashboard';
import UploadProblem from './pages/User/UploadProblem';
import DiagnosisHistory from './pages/User/DiagnosisHistory';
import FindExperts from './pages/User/FindExperts';
import UserProfile from './pages/User/UserProfile';

// Expert Pages
import ExpertDashboard from './pages/Expert/ExpertDashboard';
import Requests from './pages/Expert/Requests';
import ExpertProfile from './pages/Expert/ExpertProfile';

// Admin Pages
import AdminDashboard from './pages/Admin/AdminDashboard';
import AdminRegistrations from './pages/Admin/AdminRegistrations';
import ManageExperts from './pages/Admin/ManageExperts';
import ManageUsers from './pages/Admin/ManageUsers';
import SupportIssues from './pages/Admin/SupportIssues';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/login" replace />; 
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public Routes - Moved Register out of Protected Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} /> {/* Corrected path */}

        {/* User Routes */}
        <Route path="/user" element={
          <ProtectedRoute allowedRoles={['user']}>
            <Layout />
          </ProtectedRoute>
        }>
          {/* Child paths are now relative (no leading slash) */}
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<UserDashboard />} />
          <Route path="upload" element={<UploadProblem />} />
          <Route path="history" element={<DiagnosisHistory />} />
          <Route path="experts" element={<FindExperts />} />
          <Route path="profile" element={<UserProfile />} />
        </Route>

        {/* Expert Routes */}
        <Route path="/expert" element={
          <ProtectedRoute allowedRoles={['expert']}>
            <Layout />
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<ExpertDashboard />} />
          <Route path="requests" element={<Requests />} />
          <Route path="profile" element={<ExpertProfile />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Layout />
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="registrations" element={<AdminRegistrations />} />
          <Route path="experts" element={<ManageExperts />} />
          <Route path="users" element={<ManageUsers />} />
          <Route path="support" element={<SupportIssues />} />
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;