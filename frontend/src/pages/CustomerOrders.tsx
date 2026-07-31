import React, { useState, useEffect } from 'react';
import { apiClient, getAccessToken } from '../services/authService';
import { customerSocket } from '../services/socket';
import toast from 'react-hot-toast';

export default function CustomerOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();

    customerSocket.auth = { token: getAccessToken() };
    customerSocket.connect();

    const handleStatusUpdate = ({ orderId, newStatus }: any) => {
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    };

    const handleNewOrder = (order: any) => {
      setOrders(prev => [order, ...prev]);
    };

    customerSocket.on('order-status-updated', handleStatusUpdate);
    customerSocket.on('new-order', handleNewOrder);

    return () => {
      customerSocket.off('order-status-updated', handleStatusUpdate);
      customerSocket.off('new-order', handleNewOrder);
      // customerSocket.disconnect();
    };
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const { data } = await apiClient.get('/orders');
      if (data && data.data) {
        setOrders(data.data);
      }
    } catch (error) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteOrder = async (orderId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this order?')) return;
    
    try {
      await apiClient.delete(`/orders/${orderId}`);
      toast.success('Order deleted successfully');
      fetchOrders();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete order');
    }
  };

  if (loading) {
    return <div className="p-8">Loading orders...</div>;
  }

  if (orders.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
        <p className="text-gray-500">You haven't placed any orders yet.</p>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING_VERIFICATION': return 'bg-yellow-100 text-yellow-800';
      case 'CONFIRMED': return 'bg-blue-100 text-blue-800';
      case 'PREPARING': return 'bg-purple-100 text-purple-800';
      case 'READY_FOR_PICKUP': return 'bg-orange-100 text-orange-800 animate-pulse border border-orange-200';
      case 'COLLECTED': return 'bg-teal-100 text-teal-800';
      case 'COMPLETED': return 'bg-green-100 text-green-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200 text-sm text-gray-600">
            <th className="p-4 font-semibold">Order ID</th>
            <th className="p-4 font-semibold">Date</th>
            <th className="p-4 font-semibold">Status</th>
            <th className="p-4 font-semibold">Total Amount</th>
            <th className="p-4 font-semibold text-right">Items</th>
            <th className="p-4 font-semibold text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 text-sm">
          {orders.map((order) => (
            <React.Fragment key={order.id}>
              <tr 
                className={`hover:bg-gray-50 transition-colors cursor-pointer ${expandedOrderId === order.id ? 'bg-gray-50' : ''}`}
                onClick={() => setExpandedOrderId(expandedOrderId === order.id ? null : order.id)}
              >
                <td className="p-4 font-medium text-[#003B8E]">{order.id}</td>
                <td className="p-4 text-gray-600">{new Date(order.created_at).toLocaleDateString()}</td>
                <td className="p-4">
                  <span className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider ${getStatusBadge(order.status)}`}>
                    {order.status.replace(/_/g, ' ')}
                  </span>
                </td>
                <td className="p-4 text-gray-900 font-bold">₹{Number(order.total_amount).toLocaleString()}</td>
                <td className="p-4 text-right text-gray-500">
                  {order.items.reduce((acc: number, item: any) => acc + item.quantity, 0)} items
                </td>
                <td className="p-4 text-right">
                  {(order.status === 'CANCELLED' || order.status === 'COMPLETED' || order.status === 'COLLECTED') && (
                    <button
                      onClick={(e) => handleDeleteOrder(order.id, e)}
                      className="text-red-500 hover:text-red-700 text-sm font-medium px-2 py-1 rounded hover:bg-red-50 transition-colors"
                    >
                      Delete
                    </button>
                  )}
                </td>
              </tr>
              {expandedOrderId === order.id && (
                <tr>
                  <td colSpan={6} className="p-0 border-b border-gray-200">
                    <div className="bg-gray-50 p-6 shadow-inner">
                      <h4 className="font-semibold text-gray-900 mb-4">Order Items</h4>
                      <div className="space-y-4">
                        {order.items.map((item: any) => (
                          <div key={item.id} className="flex items-center gap-4 bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                            <div className="w-16 h-16 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
                              {item.variant?.product?.images?.[0] ? (
                                <img src={item.variant.product.images[0].url} alt={item.variant.product.name} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">No img</div>
                              )}
                            </div>
                            <div className="flex-grow">
                              <h5 className="font-medium text-gray-900">{item.variant?.product?.name || 'Unknown Product'}</h5>
                              <p className="text-sm text-gray-500 mt-1">Variant: {item.variant?.sku || 'N/A'}</p>
                            </div>
                            <div className="text-right">
                              <div className="text-sm text-gray-500">₹{Number(item.price).toLocaleString()} × {item.quantity}</div>
                              <div className="text-base font-bold text-[#003B8E] mt-1">₹{(Number(item.price) * item.quantity).toLocaleString()}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      {order.notes && (
                        <div className="mt-6 bg-yellow-50 border border-yellow-100 rounded-md p-4">
                          <h5 className="text-sm font-semibold text-yellow-800 mb-1">Order Notes:</h5>
                          <p className="text-sm text-yellow-700">{order.notes}</p>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
