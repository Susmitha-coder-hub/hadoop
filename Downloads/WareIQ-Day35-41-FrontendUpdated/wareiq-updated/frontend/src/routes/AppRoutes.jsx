import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Loader from '../components/ui/Loader';

// Lazy Load Pages
const LoginPage = lazy(() => import('../pages/Auth/LoginPage'));
const RegisterPage = lazy(() => import('../pages/Auth/RegisterPage'));
const DashboardPage = lazy(() => import('../pages/Dashboard/DashboardPage'));
const UnauthorizedPage = lazy(() => import('../pages/Unauthorized/UnauthorizedPage'));
const NotFoundPage = lazy(() => import('../pages/NotFound/NotFoundPage'));
const InventoryPage = lazy(() => import('../pages/Inventory/InventoryPage'));
const ScannerPage = lazy(() => import('../pages/Scanner/ScannerPage'));
const MobileScannerPage = lazy(() => import('../pages/Scanner/MobileScannerPage'));
const OrdersPage = lazy(() => import('../pages/Orders/OrdersPage'));
const ReportsPage = lazy(() => import('../pages/Reports/ReportsPage'));
const SettingsPage = lazy(() => import('../pages/Settings/SettingsPage'));
const AuditTrailPage = lazy(() => import('../pages/AuditTrail/AuditTrailPage'));

import ProtectedRoute from './ProtectedRoute';
import RoleBasedRoute from './RoleBasedRoute';
import DashboardLayout from '../layouts/DashboardLayout';
import AuthLayout from '../layouts/AuthLayout';

const AppRoutes = () => {
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center bg-background"><Loader /></div>}>
      <Routes>
        {/* Public Routes with AuthLayout */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />
        </Route>
        <Route path="/m/:sessionKey" element={<MobileScannerPage />} />

        {/* Protected Routes with DashboardLayout */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout><Outlet /></DashboardLayout>}>
            <Route path="/dashboard" element={<DashboardPage />} />

            {/* Role Based Routes */}
            <Route element={<RoleBasedRoute allowedRoles={['Admin', 'Manager', 'Staff', 'Admin/Manager']} />}>
              <Route path="/inventory" element={<InventoryPage />} />
              <Route path="/scanner" element={<ScannerPage />} />
              <Route path="/orders" element={<OrdersPage />} />
            </Route>

            <Route element={<RoleBasedRoute allowedRoles={['Admin', 'Manager', 'Admin/Manager']} />}>
              <Route path="/reports" element={<ReportsPage />} />
            </Route>

            <Route element={<RoleBasedRoute allowedRoles={['Admin', 'Admin/Manager']} />}>
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/audit-trail" element={<AuditTrailPage />} />
            </Route>
          </Route>
        </Route>

        {/* 404 & Redirects */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
