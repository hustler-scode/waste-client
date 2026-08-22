import { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const RoleProtectedRoute = ({ requiredPermission }) => {
  const { token, isLoadingRoles, hasPermission } = useContext(AuthContext);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (isLoadingRoles) {
    return <div>Loading permissions...</div>;
  }

  if (!hasPermission(requiredPermission)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default RoleProtectedRoute;
