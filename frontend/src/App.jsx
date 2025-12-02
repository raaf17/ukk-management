import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/authStore';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/student/Dashboard';
import CommitteeDashboard from './pages/committee/Dashboard';
import AdminDashboard from './pages/admin/Dashboard';
import Layout from './components/Layout';

function App() {
  return (
    <>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/" element={<Layout />}>
            <Route index element={<ProtectedRoute><DashboardRouter /></ProtectedRoute>} />
            <Route path="registrations" element={<ProtectedRoute><StudentDashboard /></ProtectedRoute>} />
            <Route path="committee/*" element={<ProtectedRoute role="committee"><CommitteeDashboard /></ProtectedRoute>} />
            <Route path="admin/*" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
          </Route>
        </Routes>
      </Router>
      <Toaster position="top-right" />
    </>
  );
}

function DashboardRouter() {
  const { user } = useAuthStore();
  
  if (user?.role === 'admin') return <Navigate to="/admin" />;
  if (user?.role === 'committee') return <Navigate to="/committee" />;
  return <StudentDashboard />;
}

function ProtectedRoute({ children, role }) {
  const { user, isAuthenticated } = useAuthStore();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  
  if (role && user?.role !== role) {
    return <Navigate to="/" />;
  }
  
  return children;
}

export default App;