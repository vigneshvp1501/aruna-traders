import { useAuth } from '../hooks/useAuth';
import { useNavigate, useSearchParams } from 'react-router-dom';
import CustomerOrders from './CustomerOrders';

export default function CustomerAccount() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'profile';

  const handleLogout = async () => {
    const success = await logout();
    if (success) {
      navigate('/login');
    }
  };

  const handleTabChange = (tab: string) => {
    setSearchParams({ tab });
  };

  if (!user) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  return (
    <div className="flex-1 flex w-full">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 p-6 flex flex-col h-[calc(100vh-64px)] sticky top-16">
        <div className="font-bold text-xl text-[#003B8E] mb-8">My Account</div>
        <nav className="flex-1 space-y-2 text-gray-700">
          <button onClick={() => handleTabChange('profile')} className={`block w-full text-left px-4 py-2 rounded-md ${activeTab === 'profile' ? 'bg-[#003B8E] text-white' : 'hover:bg-gray-100'}`}>My Profile</button>
          <button onClick={() => handleTabChange('orders')} className={`block w-full text-left px-4 py-2 rounded-md ${activeTab === 'orders' ? 'bg-[#003B8E] text-white' : 'hover:bg-gray-100'}`}>My Orders</button>
          <button onClick={() => handleTabChange('wishlist')} className={`block w-full text-left px-4 py-2 rounded-md ${activeTab === 'wishlist' ? 'bg-[#003B8E] text-white' : 'hover:bg-gray-100'}`}>Wishlist</button>
          <button onClick={() => handleTabChange('addresses')} className={`block w-full text-left px-4 py-2 rounded-md ${activeTab === 'addresses' ? 'bg-[#003B8E] text-white' : 'hover:bg-gray-100'}`}>Addresses</button>
          <button onClick={() => handleTabChange('invoices')} className={`block w-full text-left px-4 py-2 rounded-md ${activeTab === 'invoices' ? 'bg-[#003B8E] text-white' : 'hover:bg-gray-100'}`}>Invoices</button>
        </nav>
        <button onClick={handleLogout} className="mt-auto px-4 py-2 text-red-600 hover:bg-red-50 rounded-md text-left font-medium">
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          {activeTab === 'profile' && `My Profile`}
          {activeTab === 'orders' && 'My Orders'}
          {activeTab === 'wishlist' && 'My Wishlist'}
          {activeTab === 'addresses' && 'Saved Addresses'}
          {activeTab === 'invoices' && 'My Invoices'}
        </h1>
        
        {activeTab === 'profile' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 max-w-xl">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Personal Information</h2>
            <div className="flex flex-col gap-4">
              <div className="p-4 bg-gray-50 rounded-md border border-gray-100">
                <span className="text-sm text-gray-500 block">Name</span>
                <span className="font-medium text-gray-900">{user.full_name}</span>
              </div>
              <div className="p-4 bg-gray-50 rounded-md border border-gray-100">
                <span className="text-sm text-gray-500 block">Email</span>
                <span className="font-medium text-gray-900">{user.email}</span>
              </div>
              <div className="p-4 bg-gray-50 rounded-md border border-gray-100">
                <span className="text-sm text-gray-500 block">Phone</span>
                <span className="font-medium text-gray-900">{user.phone || 'Not provided'}</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'orders' && <CustomerOrders />}
        
        {activeTab === 'wishlist' && <div className="text-gray-500">Your wishlist items will appear here.</div>}
        {activeTab === 'addresses' && <div className="text-gray-500">Your saved addresses will appear here.</div>}
        {activeTab === 'invoices' && <div className="text-gray-500">Your past invoices will appear here.</div>}
      </main>
    </div>
  );
}
