import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AppLayout from './components/AppLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import Caregivers from './pages/Caregivers';
import ComingSoon from './pages/ComingSoon';

function RequireAuth({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function PublicOnly({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/" replace /> : children;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
          <Route path="/register" element={<PublicOnly><Register /></PublicOnly>} />

          <Route
            element={
              <RequireAuth>
                <AppLayout />
              </RequireAuth>
            }
          >
            <Route path="/" element={<Dashboard />} />
            <Route path="/clients" element={<Clients />} />
            <Route path="/caregivers" element={<Caregivers />} />
            <Route
              path="/scheduling"
              element={<ComingSoon title="Scheduling" description="Assign caregivers to clients and manage shift calendars." />}
            />
            <Route
              path="/care-notes"
              element={<ComingSoon title="AI Care Notes" description="AI-assisted visit notes generated from caregiver input." />}
            />
            <Route
              path="/billing"
              element={<ComingSoon title="Billing & Invoices" description="Generate and track invoices for client billing." />}
            />
            <Route
              path="/reports"
              element={<ComingSoon title="Reports" description="Agency-wide reporting on hours, visits, and revenue." />}
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
