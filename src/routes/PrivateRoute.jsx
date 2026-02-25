import { Navigate, Outlet } from 'react-router';
import useAuthStore from '../lib/stores/auth.store';

const PrivateRoute = () => {
  const { isAuthenticated } = useAuthStore((state) => state);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default PrivateRoute;
