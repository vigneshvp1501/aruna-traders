import { MdClose, MdDelete, MdAdd, MdRemove } from 'react-icons/md';
import { useCart } from '../hooks/useCart';
import { useNavigate } from 'react-router-dom';

export default function CartSidebar() {
  const { isCartOpen, setIsCartOpen, cartItems, cartTotalPrice, updateQuantity, removeFromCart } = useCart();
  const navigate = useNavigate();

  return (
    <>
      {/* Backdrop */}
      {isCartOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 transition-opacity"
          onClick={() => setIsCartOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <div 
        className={`fixed top-0 right-0 h-full w-[400px] bg-white shadow-2xl z-50 flex flex-col transform transition-transform duration-300 ease-in-out ${
          isCartOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="p-4 border-b flex justify-between items-center bg-[#003B8E] text-white">
          <h2 className="text-lg font-bold">Your Cart</h2>
          <button onClick={() => setIsCartOpen(false)} className="hover:text-gray-200">
            <MdClose size={24} />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
          {cartItems.length === 0 ? (
            <div className="text-center text-gray-500 mt-10">Your cart is empty</div>
          ) : (
            cartItems.map(item => (
              <div key={item.id} className="flex gap-4 border-b pb-4">
                <div className="w-20 h-20 bg-gray-100 flex-shrink-0 flex items-center justify-center p-1 rounded border">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.title} className="max-w-full max-h-full object-contain mix-blend-multiply" />
                  ) : (
                    <span className="text-2xl">🔧</span>
                  )}
                </div>
                
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-[13px] font-bold text-[#1a2542] line-clamp-2">{item.title}</h3>
                    <p className="text-[#3b4b6b] font-medium mt-1">
                      Rs. {item.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <div className="flex items-center border rounded">
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="px-2 py-1 hover:bg-gray-100 text-[#1a2542]">
                        <MdRemove size={16}/>
                      </button>
                      <span className="px-3 text-[14px] font-medium text-[#1a2542]">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="px-2 py-1 hover:bg-gray-100 text-[#1a2542]">
                        <MdAdd size={16}/>
                      </button>
                    </div>
                    <button onClick={() => removeFromCart(item.id)} className="text-red-500 hover:bg-red-50 p-1 rounded">
                      <MdDelete size={20} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        
        {cartItems.length > 0 && (
          <div className="p-4 border-t bg-gray-50">
            <div className="flex justify-between items-center mb-4 text-[#1a2542]">
              <span className="font-medium text-[16px]">Subtotal:</span>
              <span className="font-bold text-[20px]">
                Rs. {cartTotalPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <button 
              onClick={() => {
                setIsCartOpen(false);
                navigate('/checkout');
              }}
              className="w-full bg-[#ff9900] hover:bg-[#e68a00] text-[#111] font-bold py-3 rounded-full shadow-sm transition-colors text-[15px]"
            >
              Proceed to Checkout
            </button>
            <p className="text-center text-xs text-gray-500 mt-3 font-medium">
              Payment is collected at the store during pickup.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
