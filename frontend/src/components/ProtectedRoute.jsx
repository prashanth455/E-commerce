import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-navy-200 border-t-brand-orange" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" state={{ from: location.pathname, defaultRole: roles?.[0] || 'customer' }} replace />;
  }

  if (roles && !roles.includes(user?.role)) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="card p-8">
          <h1 className="text-2xl font-bold text-navy-900">Access Restricted</h1>
          <p className="mt-2 text-sm text-slate-600">
            This portal requires <span className="font-semibold">{roles.join(' or ')}</span> privileges. You are signed in as{' '}
            <span className="font-semibold capitalize">{user?.role}</span>.
          </p>
        </div>
      </div>
    );
  }

  return children;
}
