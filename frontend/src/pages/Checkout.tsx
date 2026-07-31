import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { apiClient } from '../services/authService';
import toast from 'react-hot-toast';
import { MdStorefront, MdPayment, MdPerson, MdDirections } from 'react-icons/md';

export default function Checkout() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { cartItems, cartTotalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthLoading && !user) {
      toast.error('Please login to continue checkout');
      navigate('/login?redirect=/checkout');
    }
  }, [user, isAuthLoading, navigate]);

  if (isAuthLoading || !user) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="animate-pulse flex flex-col items-center">
        <div className="w-12 h-12 border-4 border-[#ff9900] border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500 font-medium">Verifying account...</p>
      </div>
    </div>;
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <h2 className="text-2xl font-bold mb-4 text-[#1a2542]">Your cart is empty</h2>
        <button onClick={() => navigate('/products/all')} className="bg-[#ff9900] text-[#111] font-bold px-8 py-3 rounded-full hover:scale-105 transition-transform">
          Continue Shopping
        </button>
      </div>
    );
  }

  const handlePlaceOrder = async () => {
    try {
      setIsSubmitting(true);
      
      const payload = {
        customer_name: user.full_name,
        email: user.email,
        phone: user.phone,
        company_name: user.company_name || undefined,
        gst_number: user.gst_number || undefined,
        delivery_method: 'STORE_PICKUP',
        items: [] as any[]
      };

      for (const item of cartItems) {
        if (!item.variantId) {
          throw new Error(`The item "${item.title}" is missing variant details.`);
        }

        payload.items.push({
          product_variant_id: item.variantId,
          quantity: item.quantity
        });
      }

      const response = await apiClient.post('/orders', payload);
      
      if (response.data.success) {
        const orderId = response.data.data.id;
        clearCart();
        navigate(`/order-success/${orderId}`);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message || 'Failed to place order');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#f5f5f5] min-h-screen py-10">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold text-[#1a2542] mb-8 uppercase tracking-wide">Checkout</h1>
        
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-2/3 space-y-6">
            
            {/* Customer Info Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-[#003B8E]">
                  <MdPerson size={24} />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Customer Details</h2>
              </div>
              
              <div className="bg-gray-50 p-5 rounded-xl border border-gray-200">
                <h3 className="font-bold text-gray-900 text-lg">{user.full_name}</h3>
                <p className="text-gray-600 mt-1">{user.email}</p>
                <p className="text-gray-600">{user.phone}</p>
                {(user.company_name || user.gst_number) && (
                  <div className="mt-3 pt-3 border-t border-gray-200 text-sm">
                    {user.company_name && <p className="text-gray-600"><span className="font-semibold text-gray-700">Company:</span> {user.company_name}</p>}
                    {user.gst_number && <p className="text-gray-600"><span className="font-semibold text-gray-700">GST:</span> {user.gst_number}</p>}
                  </div>
                )}
              </div>
            </div>

            {/* Pickup Location Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600">
                  <MdStorefront size={24} />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Pickup Location</h2>
              </div>
              <div className="bg-gray-50 p-5 rounded-xl border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">Aruna Traders</h3>
                  <p className="text-gray-600 mt-1">Medavakkam Main Road, Kilkattalai</p>
                  <p className="text-gray-600">Chennai, Tamil Nadu 600117</p>
                </div>
                <a 
                  href="https://maps.app.goo.gl/NwjGLaKhgZayqPVv6?g_st=ac" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-white border border-gray-300 hover:border-[#003B8E] hover:text-[#003B8E] text-gray-700 font-medium px-4 py-2.5 rounded-lg transition-colors shadow-sm whitespace-nowrap"
                >
                  <MdDirections size={20} />
                  Get Directions
                </a>
              </div>
            </div>

            {/* Payment Method Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-purple-600">
                  <MdPayment size={24} />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Payment Method</h2>
              </div>
              <div 
                className={`border-2 p-5 rounded-xl flex items-start gap-4 cursor-pointer transition-colors ${paymentMethod === 'pickup' ? 'border-[#003B8E] bg-blue-50/30' : 'border-gray-200 hover:border-gray-300'}`}
                onClick={() => setPaymentMethod(prev => prev === 'pickup' ? null : 'pickup')}
              >
                <div className="mt-1">
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'pickup' ? 'border-[#003B8E]' : 'border-gray-300'}`}>
                    {paymentMethod === 'pickup' && <div className="w-2.5 h-2.5 rounded-full bg-[#003B8E]"></div>}
                  </div>
                </div>
                <div>
                  <h3 className={`font-bold text-lg ${paymentMethod === 'pickup' ? 'text-[#003B8E]' : 'text-gray-700'}`}>Pay at Pickup</h3>
                  <p className="text-gray-600 mt-1 text-sm leading-relaxed max-w-md">
                    Pay when you collect your order from Aruna Traders. No online payment is required.
                  </p>
                </div>
              </div>
            </div>

          </div>

          {/* Order Summary */}
          <div className="lg:w-1/3">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-24">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h2>
              
              <div className="space-y-4 mb-6 max-h-[300px] overflow-y-auto pr-2">
                {cartItems.map(item => (
                  <div key={item.id} className="flex gap-3 text-sm">
                    <div className="w-12 h-12 bg-gray-100 rounded border flex items-center justify-center flex-shrink-0 p-1">
                       {item.imageUrl ? <img src={item.imageUrl} className="max-w-full max-h-full mix-blend-multiply" /> : '🔧'}
                    </div>
                    <div className="flex-1 flex flex-col justify-center">
                       <span className="text-gray-900 font-medium line-clamp-1">{item.title}</span>
                       <span className="text-gray-500 text-xs mt-0.5">Qty: {item.quantity}</span>
                    </div>
                    <div className="flex items-center justify-end">
                      <span className="text-gray-900 font-bold">₹{(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-100 pt-4 mb-6">
                <div className="flex justify-between text-lg font-extrabold text-gray-900">
                  <span>Grand Total</span>
                  <span>₹{cartTotalPrice.toLocaleString()}</span>
                </div>
                <p className="text-xs text-gray-500 mt-1 text-right">Taxes included</p>
              </div>

              <button
                type="button"
                onClick={handlePlaceOrder}
                disabled={isSubmitting || paymentMethod !== 'pickup'}
                className={`w-full font-extrabold text-lg py-4 rounded-xl shadow-md transition-all flex justify-center items-center gap-2 ${
                  isSubmitting || paymentMethod !== 'pickup'
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-[#ff9900] hover:bg-[#e68a00] hover:scale-[1.02] active:scale-[0.98] text-[#111]'
                }`}
              >
                {isSubmitting ? (
                  <>
                     <div className="w-5 h-5 border-2 border-gray-500 border-t-transparent rounded-full animate-spin"></div>
                     Processing...
                  </>
                ) : 'Place Pickup Order'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
