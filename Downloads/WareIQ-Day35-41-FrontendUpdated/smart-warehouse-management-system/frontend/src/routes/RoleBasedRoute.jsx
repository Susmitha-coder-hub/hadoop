import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';

const normalizeRole = (role) => {
  if (!role) return [];
  if (role === 'Admin/Manager') return ['Admin', 'Manager', 'Admin/Manager'];
  if (role === 'Staff') return ['Staff'];
  return [role];
};

const RoleBasedRoute = ({ allowedRoles }) => {
  const { role, isAuthenticated } = useSelector((state) => state.auth);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const userRoles = normalizeRole(role);
  const hasAccess = allowedRoles.some(r => userRoles.includes(r));

  if (!hasAccess) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export default RoleBasedRoute;