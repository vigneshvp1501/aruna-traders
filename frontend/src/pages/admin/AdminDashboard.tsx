import { useEffect, useState } from 'react';
import { MdPeople, MdInventory, MdShoppingCart, MdAttachMoney } from 'react-icons/md';
import { apiClient, getAccessToken } from '../../services/authService';
import { adminSocket } from '../../services/socket';
import toast from 'react-hot-toast';

interface DashboardStats {
  totalUsers: number;
  totalProducts: number;
  activeOrders: number;
  revenue: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await apiClient.get('/admin/stats');
        if (data.status === 'success') {
          setStats(data.data);
        }
      } catch (error) {
        toast.error('Failed to load dashboard stats');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();

    // Setup Socket
    adminSocket.auth = { token: getAccessToken() };
    adminSocket.connect();
    
    adminSocket.on('new-order', (order) => {
      toast.success(`New Order Received from ${order.customer_name}!`);
      // Update stats dynamically
      setStats((prev) => prev ? {
        ...prev,
        activeOrders: prev.activeOrders + 1,
        revenue: prev.revenue + Number(order.total_amount)
      } : prev);
    });

    return () => {
      adminSocket.off('new-order');
      adminSocket.disconnect();
    };
  }, []);

  if (loading) {
    return <div className="animate-pulse">Loading dashboard...</div>;
  }

  const statCards = [
    { title: 'Total Users', value: stats?.totalUsers || 0, icon: MdPeople, color: 'bg-blue-500' },
    { title: 'Total Products', value: stats?.totalProducts || 0, icon: MdInventory, color: 'bg-green-500' },
    { title: 'Active Orders', value: stats?.activeOrders || 0, icon: MdShoppingCart, color: 'bg-yellow-500' },
    { title: 'Revenue', value: `₹${stats?.revenue?.toLocaleString() || 0}`, icon: MdAttachMoney, color: 'bg-purple-500' },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Dashboard Overview</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 flex items-center">
              <div className={`p-4 rounded-full ${card.color} text-white mr-4`}>
                <Icon className="w-8 h-8" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">{card.title}</p>
                <p className="text-2xl font-bold text-gray-900">{card.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Activity</h3>
        <p className="text-gray-500">Activity stream will go here. Connect to real backend metrics.</p>
      </div>
    </div>
  );
}
