import React, { useState, useEffect } from 'react';
import { apiClient, getAccessToken } from '../../services/authService';
import { adminSocket } from '../../services/socket';
import toast from 'react-hot-toast';

export default function AdminOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();

    adminSocket.auth = { token: getAccessToken() };
    adminSocket.connect();
    
    const handleNewOrder = (order: any) => {
      toast.success(`New Order Received: ${order.id}`);
      // Prepend the new order to the list
      setOrders(prev => [order, ...prev]);
    };

    const handleStatusUpdate = ({ orderId, newStatus }: any) => {
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    };

    adminSocket.on('new-order', handleNewOrder);
    adminSocket.on('order-status-updated', handleStatusUpdate);

    return () => {
      adminSocket.off('new-order', handleNewOrder);
      adminSocket.off('order-status-updated', handleStatusUpdate);
      // adminSocket.disconnect();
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

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      await apiClient.patch(`/orders/${orderId}/status`, { status: newStatus });
      toast.success('Order status updated');
      fetchOrders(); // refresh
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  if (loading) {
    return <div className="p-8">Loading orders...</div>;
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING_VERIFICATION': return 'bg-yellow-100 text-yellow-800';
      case 'CONFIRMED': return 'bg-blue-100 text-blue-800';
      case 'PREPARING': return 'bg-purple-100 text-purple-800';
      case 'READY_FOR_PICKUP': return 'bg-orange-100 text-orange-800 animate-pulse';
      case 'COLLECTED': return 'bg-teal-100 text-teal-800';
      case 'COMPLETED': return 'bg-green-100 text-green-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Order Management</h2>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-sm text-gray-600">
              <th className="p-4 font-semibold">Order ID</th>
              <th className="p-4 font-semibold">Customer</th>
              <th className="p-4 font-semibold">Date</th>
              <th className="p-4 font-semibold">Total Amount</th>
              <th className="p-4 font-semibold">Status</th>
              <th className="p-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 text-sm">
            {orders.map((order) => (
              <React.Fragment key={order.id}>
                <tr className="hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => setExpandedOrderId(expandedOrderId === order.id ? null : order.id)}>
                  <td className="p-4 font-medium text-gray-900">{order.id}</td>
                  <td className="p-4">
                    <div className="font-medium text-gray-900">{order.customer_name}</div>
                    <div className="text-gray-500 text-xs">{order.email}</div>
                    <div className="text-gray-500 text-xs">{order.phone}</div>
                  </td>
                  <td className="p-4 text-gray-600">{new Date(order.created_at).toLocaleDateString()}</td>
                  <td className="p-4 text-gray-900 font-bold">₹{Number(order.total_amount).toLocaleString()}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getStatusBadge(order.status)}`}>
                      {order.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-end gap-2">
                      {order.status === 'PENDING_VERIFICATION' && (
                        <button onClick={(e) => { e.stopPropagation(); handleStatusChange(order.id, 'CONFIRMED'); }} className="bg-blue-600 text-white px-3 py-1.5 rounded text-xs font-bold hover:bg-blue-700">Confirm</button>
                      )}
                      {order.status === 'CONFIRMED' && (
                        <button onClick={(e) => { e.stopPropagation(); handleStatusChange(order.id, 'PREPARING'); }} className="bg-purple-600 text-white px-3 py-1.5 rounded text-xs font-bold hover:bg-purple-700">Prepare</button>
                      )}
                      {order.status === 'PREPARING' && (
                        <button onClick={(e) => { e.stopPropagation(); handleStatusChange(order.id, 'READY_FOR_PICKUP'); }} className="bg-orange-600 text-white px-3 py-1.5 rounded text-xs font-bold hover:bg-orange-700">Ready for Pickup</button>
                      )}
                      {order.status === 'READY_FOR_PICKUP' && (
                        <button onClick={(e) => { e.stopPropagation(); handleStatusChange(order.id, 'COLLECTED'); }} className="bg-teal-600 text-white px-3 py-1.5 rounded text-xs font-bold hover:bg-teal-700">Mark Collected</button>
                      )}
                      {order.status === 'COLLECTED' && (
                        <button onClick={(e) => { e.stopPropagation(); handleStatusChange(order.id, 'COMPLETED'); }} className="bg-green-600 text-white px-3 py-1.5 rounded text-xs font-bold hover:bg-green-700">Complete</button>
                      )}
                      
                      {order.status !== 'CANCELLED' && order.status !== 'COMPLETED' && order.status !== 'COLLECTED' && (
                        <button onClick={(e) => { e.stopPropagation(); handleStatusChange(order.id, 'CANCELLED'); }} className="bg-red-100 text-red-700 px-3 py-1.5 rounded text-xs font-medium hover:bg-red-200">Cancel</button>
                      )}
                      {order.status === 'COMPLETED' && (
                        <span className="text-green-600 font-bold px-3 py-1.5 text-xs">✓ Completed</span>
                      )}
                      {order.status === 'CANCELLED' && (
                        <span className="text-red-600 font-bold px-3 py-1.5 text-xs">Cancelled</span>
                      )}
                    </div>
                  </td>
                </tr>
                {expandedOrderId === order.id && (
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <td colSpan={6} className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                          <h4 className="font-bold text-gray-900 mb-4">Customer Details</h4>
                          <div className="space-y-2 text-sm text-gray-600 bg-white p-4 rounded border border-gray-100 shadow-sm">
                            <p><span className="font-medium text-gray-900">Name:</span> {order.customer_name}</p>
                            <p><span className="font-medium text-gray-900">Email:</span> {order.email}</p>
                            <p><span className="font-medium text-gray-900">Phone:</span> {order.phone}</p>
                            {order.company_name && <p><span className="font-medium text-gray-900">Company:</span> {order.company_name}</p>}
                            {order.gst_number && <p><span className="font-medium text-gray-900">GST:</span> {order.gst_number}</p>}
                          </div>
                          
                          <h4 className="font-bold text-gray-900 mt-6 mb-4">Pickup Information</h4>
                          <div className="space-y-1 text-sm text-gray-600 bg-green-50 p-4 rounded border border-green-100">
                            <p className="font-bold text-green-800">Store Pickup</p>
                            <p>Aruna Traders</p>
                            <p>Medavakkam Main Road, Kilkattalai, Chennai</p>
                            <p className="mt-2 font-bold text-[#1a2542]">Payment: Pay at Store</p>
                          </div>
                        </div>

                        <div>
                          <h4 className="font-bold text-gray-900 mb-4">Order Items</h4>
                          <div className="space-y-3">
                            {order.items?.map((item: any) => (
                              <div key={item.id} className="flex gap-4 items-center bg-white p-3 rounded shadow-sm border border-gray-100">
                                {item.variant?.product?.images?.[0] ? (
                                  <img src={item.variant.product.images[0].url} alt={item.variant.product.name} className="w-12 h-12 object-contain mix-blend-multiply" />
                                ) : (
                                  <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center text-xl">🔧</div>
                                )}
                                <div className="flex-1">
                                  <p className="font-medium text-gray-900 text-sm line-clamp-1">{item.variant?.product?.name || 'Unknown Product'}</p>
                                  <p className="text-xs text-gray-500 mt-0.5">SKU: {item.variant?.sku}</p>
                                </div>
                                <div className="text-right">
                                  <p className="text-sm font-bold text-gray-900">
                                    {item.quantity} × ₹{Number(item.unit_price).toLocaleString()}
                                  </p>
                                  <p className="text-xs text-gray-500 mt-0.5">₹{Number(item.total_price).toLocaleString()}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                          
                          <div className="mt-6 pt-4 border-t border-gray-200">
                            <div className="flex justify-between font-extrabold text-lg text-gray-900 mb-4">
                              <span>Total Amount:</span>
                              <span>₹{Number(order.total_amount).toLocaleString()}</span>
                            </div>
                            <p className="text-sm text-gray-500">Order Placed: {new Date(order.created_at).toLocaleString()}</p>
                            {order.notes && <p className="text-sm text-gray-600 mt-2 bg-yellow-50 p-2 rounded border border-yellow-100"><strong>Notes:</strong> {order.notes}</p>}
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            No orders found.
          </div>
        )}
      </div>
    </div>
  );
}
