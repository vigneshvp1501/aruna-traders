import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function AdminRoute() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== 'admin' && user?.role !== 'super_admin' && user?.role !== 'sales' && user?.role !== 'warehouse') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <h1 className="text-4xl font-bold text-red-600 mb-4">403 Forbidden</h1>
        <p className="text-gray-700 mb-6">You do not have permission to access the Admin ERP.</p>
        <button onClick={() => window.location.href = '/account'} className="px-6 py-2 bg-[#003B8E] text-white rounded-md">
          Go to My Account
        </button>
      </div>
    );
  }

  return <Outlet />;
}
