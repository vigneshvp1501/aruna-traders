import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MdCheckCircle, MdStorefront, MdTimer, MdDirections } from 'react-icons/md';
import { apiClient } from '../services/authService';

export default function OrderSuccess() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const { data } = await apiClient.get(`/orders/${orderId}`);
        if (data.status === 'success') {
          setOrder(data.data);
        }
      } catch (error) {
        console.error('Failed to fetch order', error);
      } finally {
        setLoading(false);
      }
    };
    
    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  if (loading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="bg-[#f5f5f5] min-h-screen py-16">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          
          <div className="bg-green-500 py-12 px-8 flex flex-col items-center text-center text-white relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white to-transparent"></div>
            
            <div className="relative z-10 animate-[bounce_1s_infinite]">
              <MdCheckCircle className="w-20 h-20 text-white drop-shadow-md" />
            </div>
            <h1 className="text-4xl font-extrabold mt-6 relative z-10 drop-shadow-sm tracking-tight">Thank You!</h1>
            <p className="text-green-50 text-lg mt-2 relative z-10 font-medium max-w-sm">
              Your order has been received and is pending verification.
            </p>
          </div>

          <div className="p-8 md:p-12">
            <div className="flex flex-col items-center border-b border-gray-100 pb-8 mb-8">
              <span className="text-gray-500 text-sm font-semibold uppercase tracking-wider mb-1">Order Number</span>
              <span className="text-3xl font-extrabold text-[#1a2542] bg-gray-50 px-6 py-2 rounded-xl border border-gray-200">
                {order?.id || orderId}
              </span>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="bg-orange-50 rounded-2xl p-6 border border-orange-100">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
                    <MdTimer size={24} />
                  </div>
                  <h3 className="font-bold text-gray-900">Preparation Time</h3>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed font-medium">
                  Approximately <strong className="text-orange-600 font-bold">15 minutes</strong> during business hours, depending on stock availability and order size.
                </p>
              </div>

              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100 flex flex-col">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                    <MdStorefront size={24} />
                  </div>
                  <h3 className="font-bold text-gray-900">Pickup Location</h3>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-700 font-bold leading-relaxed">Aruna Traders</p>
                  <p className="text-sm text-gray-600 mt-1">Medavakkam Main Road, Kilkattalai</p>
                  <p className="text-sm text-gray-600">Chennai, Tamil Nadu 600117</p>
                </div>
                <a 
                  href="https://maps.google.com/?q=Aruna+Traders,+Medavakkam+Main+Road,+Kilkattalai,+Chennai,+Tamil+Nadu+600117" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-xl text-sm transition-colors shadow-sm"
                >
                  <MdDirections size={18} />
                  Get Directions
                </a>
              </div>
            </div>

            <div className="mt-8 bg-gray-50 rounded-2xl p-6 border border-gray-200">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-semibold text-gray-500 text-sm uppercase tracking-wider mb-1">Payment Method</h3>
                  <p className="font-extrabold text-[#1a2542] text-lg">Pay at Store</p>
                </div>
                <div className="text-right">
                  <h3 className="font-semibold text-gray-500 text-sm uppercase tracking-wider mb-1">Order Status</h3>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-100 text-yellow-800 font-bold text-sm">
                    <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse"></div>
                    Pending Verification
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-10 pt-8 border-t border-gray-100 flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                onClick={() => navigate('/account?tab=orders')}
                className="px-8 py-3 bg-gray-100 hover:bg-gray-200 text-[#1a2542] font-bold rounded-full transition-colors flex-1"
              >
                View My Orders
              </button>
              <button 
                onClick={() => navigate('/')}
                className="px-8 py-3 bg-[#1a2542] hover:bg-[#0f172a] text-white font-bold rounded-full shadow-md transition-colors flex-1"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
