import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

function GuestRoute() {
  const { isAuthenticated, user, authLoading } = useAuth();

  if (authLoading) {
    return (
      <div className="container py-5 text-center">
        Memeriksa autentikasi...
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <Navigate
        to={user?.role === 'admin' ? '/admin/dashboard' : '/'}
        replace
      />
    );
  }

  return <Outlet />;
}

export default GuestRoute;
