import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import CustomerDetail from './pages/CustomerDetail';
import Plans from './pages/Plans';
import Billing from './pages/Billing';
import Complaints from './pages/Complaints';
import ComplaintDetail from './pages/ComplaintDetail';
import Network from './pages/Network';
import Staff from './pages/Staff';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import ProfilePage from './pages/ProfilePage';
import RolesPage from './pages/RolesPage';
import AccessDenied from './components/AccessDenied';
import './index.css';

/** Wraps a route element — renders <AccessDenied> if user lacks permission */
function Protected({ path, children }) {
  const { canAccess } = useAuth();
  if (!canAccess(path)) return <AccessDenied />;
  return children;
}

function AppRouter() {
  const { currentUser } = useAuth();
  if (!currentUser) return <LoginPage />;

  return (
    <AppProvider>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Protected path="/"><Dashboard /></Protected>} />
          <Route path="customers" element={<Protected path="/customers"><Customers /></Protected>} />
          <Route path="customers/:id" element={<Protected path="/customers"><CustomerDetail /></Protected>} />
          <Route path="plans" element={<Protected path="/plans"><Plans /></Protected>} />
          <Route path="billing" element={<Protected path="/billing"><Billing /></Protected>} />
          <Route path="complaints" element={<Protected path="/complaints"><Complaints /></Protected>} />
          <Route path="complaints/:id" element={<Protected path="/complaints"><ComplaintDetail /></Protected>} />
          <Route path="network" element={<Protected path="/network"><Network /></Protected>} />
          <Route path="staff" element={<Protected path="/staff"><Staff /></Protected>} />
          <Route path="reports" element={<Protected path="/reports"><Reports /></Protected>} />
          <Route path="settings" element={<Protected path="/settings"><Settings /></Protected>} />
          <Route path="profile" element={<Protected path="/profile"><ProfilePage /></Protected>} />
          <Route path="roles" element={<Protected path="/roles"><RolesPage /></Protected>} />
        </Route>
      </Routes>
    </AppProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRouter />
      </BrowserRouter>
    </AuthProvider>
  );
}
