import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { io } from 'socket.io-client';
import { getAccessToken } from '../services/authService';
import toast from 'react-hot-toast';
import { 
  MdDashboard, 
  MdPeople, 
  MdCategory, 
  MdInventory, 
  MdSettings, 
  MdLogout,
  MdShoppingCart
} from 'react-icons/md';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const token = getAccessToken();
    if (!token) return;

    const socket = io('/admin', {
      auth: { token }
    });

    socket.on('connect', () => {
      console.log('Connected to admin socket');
    });

    socket.on('new-order', (order) => {
      toast.success(`New order received: ${order.id} from ${order.customer_name}`, { duration: 5000 });
    });

    socket.on('low-stock', (data) => {
      toast.error(`LOW STOCK: ${data.sku} has only ${data.remaining} left!`, { duration: 7000 });
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleLogout = async () => {
    const success = await logout();
    if (success) {
      navigate('/login');
    }
  };

  const navItems = [
    { name: 'Overview', path: '/admin', icon: MdDashboard },
    { name: 'Orders', path: '/admin/orders', icon: MdShoppingCart },
    { name: 'Users', path: '/admin/users', icon: MdPeople },
    { name: 'Products', path: '/admin/products', icon: MdInventory },
    { name: 'Categories', path: '/admin/categories', icon: MdCategory },
    { name: 'Settings', path: '/admin/settings', icon: MdSettings },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Admin Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col h-screen sticky top-0">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-2xl font-bold text-white tracking-wide">Admin Panel</h1>
          <p className="text-slate-400 text-sm mt-1">Aruna Traders</p>
        </div>
        
        <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link 
                key={item.name}
                to={item.path} 
                className={`flex items-center px-6 py-3 text-sm font-medium transition-colors ${
                  isActive 
                    ? 'bg-blue-600 text-white border-l-4 border-blue-400' 
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white border-l-4 border-transparent'
                }`}
              >
                <Icon className="w-5 h-5 mr-3" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center px-2 py-3 mb-2">
            <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold mr-3">
              {user?.full_name?.charAt(0) || 'A'}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium text-white truncate">{user?.full_name}</p>
              <p className="text-xs text-slate-400 truncate capitalize">{user?.role}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center px-2 py-2 text-sm font-medium text-red-400 rounded-md hover:bg-slate-800 hover:text-red-300 transition-colors"
          >
            <MdLogout className="w-5 h-5 mr-3" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Admin Content */}
      <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50">
        <div className="max-w-7xl mx-auto py-8 px-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
