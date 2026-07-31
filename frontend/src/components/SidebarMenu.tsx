import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  MdClose,
  MdHome,
  MdBuild,
  MdStar,
  MdLocalFireDepartment,
  MdEmojiEvents,
  MdInventory,
  MdLocationOn,
  MdCall,
  MdChat,
  MdHelp,
  MdInfo,
  MdPerson,
  MdExpandMore,
  MdExpandLess,
  MdLogin,
  MdPersonAdd,
} from 'react-icons/md';

interface SidebarMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SidebarMenu({ isOpen, onClose }: SidebarMenuProps) {
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [isBrandsOpen, setIsBrandsOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    onClose();
    const success = await logout();
    if (success) {
      navigate('/login');
    }
  };

  // Prevent background scrolling when sidebar is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const MenuItem = ({ icon: Icon, label, to, onClick }: any) => (
    <Link
      to={to}
      onClick={() => {
        if (onClick) onClick();
        onClose();
      }}
      className="flex items-center gap-4 py-3 px-6 hover:bg-gray-50 transition-colors text-gray-700"
    >
      <Icon className="w-6 h-6 text-[#003B8E]" />
      <span className="font-medium text-[15px]">{label}</span>
    </Link>
  );

  const SubMenuItem = ({ label, to }: { label: string; to: string }) => (
    <Link
      to={to}
      onClick={onClose}
      className="block py-2.5 px-6 text-[14px] text-gray-600 hover:bg-gray-50 hover:text-[#003B8E] transition-colors"
    >
      {label}
    </Link>
  );

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Sidebar Drawer */}
      <div
        className={`fixed top-0 left-0 h-full w-[85vw] max-w-[340px] bg-white z-[101] shadow-2xl transform transition-transform duration-300 ease-in-out flex flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 bg-[#003B8E] text-white">
          <div className="flex flex-col">
            <span className="font-bold text-xl tracking-tight">Aruna Traders</span>
            <span className="text-xs text-blue-200">Industrial E-Commerce</span>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors"
          >
            <MdClose className="w-6 h-6" />
          </button>
        </div>

        {/* Scrollable Menu Content */}
        <div className="flex-1 overflow-y-auto py-4 hide-scrollbar">
          
          <MenuItem icon={MdHome} label="Home" to="/" />

          {/* Shop by Category Accordion */}
          <div>
            <button
              onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
              className="w-full flex items-center justify-between py-3 px-6 hover:bg-gray-50 transition-colors text-gray-700"
            >
              <div className="flex items-center gap-4">
                <MdBuild className="w-6 h-6 text-[#003B8E]" />
                <span className="font-medium text-[15px]">Shop by Category</span>
              </div>
              {isCategoriesOpen ? (
                <MdExpandLess className="w-5 h-5 text-gray-400" />
              ) : (
                <MdExpandMore className="w-5 h-5 text-gray-400" />
              )}
            </button>
            <div
              className={`overflow-hidden transition-all duration-300 bg-gray-50/50 border-y border-gray-100 ${
                isCategoriesOpen ? 'max-h-[500px] py-2' : 'max-h-0 py-0 border-transparent'
              }`}
            >
              <SubMenuItem label="Power Tools" to="/products/power-tools" />
              <SubMenuItem label="Hand Tools" to="/products/hand-tools" />
              <SubMenuItem label="Measuring Tools" to="/products/measuring-tools" />
              <SubMenuItem label="Electrical" to="/products/electrical" />
              <SubMenuItem label="Nuts & Bolts" to="/products/bolts-nuts" />
              <SubMenuItem label="Safety Products" to="/products/safety-products" />
              <SubMenuItem label="Adhesives" to="/products/adhesives" />
              <SubMenuItem label="Lubricants" to="/products/lubricants" />
            </div>
          </div>

          {/* Popular Brands Accordion */}
          <div>
            <button
              onClick={() => setIsBrandsOpen(!isBrandsOpen)}
              className="w-full flex items-center justify-between py-3 px-6 hover:bg-gray-50 transition-colors text-gray-700"
            >
              <div className="flex items-center gap-4">
                <MdStar className="w-6 h-6 text-[#ff9900]" />
                <span className="font-medium text-[15px]">Popular Brands</span>
              </div>
              {isBrandsOpen ? (
                <MdExpandLess className="w-5 h-5 text-gray-400" />
              ) : (
                <MdExpandMore className="w-5 h-5 text-gray-400" />
              )}
            </button>
            <div
              className={`overflow-hidden transition-all duration-300 bg-gray-50/50 border-y border-gray-100 ${
                isBrandsOpen ? 'max-h-[400px] py-2' : 'max-h-0 py-0 border-transparent'
              }`}
            >
              <SubMenuItem label="DeWalt" to="/" />
              <SubMenuItem label="Bosch" to="/" />
              <SubMenuItem label="Makita" to="/" />
              <SubMenuItem label="Stanley" to="/" />
              <SubMenuItem label="Taparia" to="/" />
              <SubMenuItem label="Ingco" to="/" />
            </div>
          </div>

          <div className="h-px bg-gray-100 my-2 mx-6" />

          <MenuItem icon={MdLocalFireDepartment} label="New Arrivals" to="/" />
          <MenuItem icon={MdEmojiEvents} label="Best Sellers" to="/" />
          <MenuItem icon={MdInventory} label="Bulk Orders" to="/" />

          <div className="h-px bg-gray-100 my-2 mx-6" />

          <MenuItem icon={MdLocationOn} label="Store Location" to="/" />
          <MenuItem icon={MdCall} label="Contact Us" to="/" />
          <MenuItem icon={MdChat} label="WhatsApp Support" to="/" />
          <MenuItem icon={MdHelp} label="FAQ" to="/" />
          <MenuItem icon={MdInfo} label="About Us" to="/" />

          <div className="h-px bg-gray-100 my-2 mx-6" />

          {/* My Account Accordion */}
          <div>
            <button
              onClick={() => setIsAccountOpen(!isAccountOpen)}
              className="w-full flex items-center justify-between py-3 px-6 hover:bg-gray-50 transition-colors text-gray-700"
            >
              <div className="flex items-center gap-4">
                {user ? (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#003B8E] to-[#0053b3] flex items-center justify-center text-white font-bold text-sm shadow-sm ring-2 ring-[#003B8E]/20">
                    {user.full_name?.charAt(0).toUpperCase()}
                  </div>
                ) : (
                  <MdPerson className="w-6 h-6 text-[#003B8E]" />
                )}
                <span className="font-semibold text-[16px] text-gray-900 tracking-tight">
                  {user ? `Hi, ${user.full_name}` : 'My Account'}
                </span>
              </div>
              {isAccountOpen ? (
                <MdExpandLess className="w-5 h-5 text-gray-400" />
              ) : (
                <MdExpandMore className="w-5 h-5 text-gray-400" />
              )}
            </button>
            <div
              className={`overflow-hidden transition-all duration-300 bg-gray-50/50 border-y border-gray-100 ${
                isAccountOpen ? 'max-h-[400px] py-2' : 'max-h-0 py-0 border-transparent'
              }`}
            >
              <SubMenuItem label="My Profile" to="/account?tab=profile" />
              <SubMenuItem label="My Orders" to="/account?tab=orders" />
              <SubMenuItem label="Wishlist" to="/wishlist" />
              <SubMenuItem label="Addresses" to="/account?tab=addresses" />
              <SubMenuItem label="Invoices" to="/account?tab=invoices" />
              {user && (
                <div 
                  onClick={handleLogout}
                  className="block py-2.5 px-6 text-[14px] text-red-600 hover:bg-red-50 cursor-pointer font-medium transition-colors"
                >
                  Logout
                </div>
              )}
            </div>
          </div>

          {!user && (
            <>
              <MenuItem icon={MdLogin} label="Login" to="/login" />
              <MenuItem icon={MdPersonAdd} label="Register" to="/register" />
            </>
          )}

        </div>
      </div>
    </>
  );
}
