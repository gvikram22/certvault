
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <p className="py-10 text-center text-slate-500">
        Checking your session...
      </p>
    );
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
