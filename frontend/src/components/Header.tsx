import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    MdLocalShipping,
    MdChat,
    MdStore,
    MdSearch,
    MdPerson,
    MdShoppingCart,
    MdMenu,
    MdFavorite
} from 'react-icons/md';

// logo removed from static imports
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { getProducts } from '../services/api';
import SidebarMenu from './SidebarMenu';

export default function Header() {
    const { cartTotalItems, setIsCartOpen } = useCart();
    const { user } = useAuth();
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const navigate = useNavigate();
    
    useEffect(() => {
        const fetchSearch = async () => {
            if (searchQuery.trim().length > 1) {
                try {
                    const res = await getProducts({ q: searchQuery });
                    const products = Array.isArray(res.data) ? res.data : (res.data?.data || []);
                    setSearchResults(products);
                } catch (e) {
                    console.error(e);
                }
            } else {
                setSearchResults([]);
            }
        };
        const timer = setTimeout(fetchSearch, 300);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    return (
        <header className="w-full bg-[#003B8E] shadow-md flex flex-col">
            <div className="max-w-[1400px] mx-auto w-full">

                {/* Top Utility Bar */}
                <div className="h-[36px] px-4 md:px-8 text-[13px] text-white flex justify-between items-center border-b border-white/10 hidden md:flex">
                    <div className="flex items-center gap-6">
                        <span className="flex items-center gap-2">
                            <MdLocalShipping size={16} /> Free Shipping above ₹3000
                        </span>
                        <span className="flex items-center gap-2">
                            <MdChat size={16} /> WhatsApp: +91 9840914131

                        </span>
                    </div>
                    <div className="flex items-center gap-6">
                        <Link to="/" className="flex items-center gap-1 hover:underline">
                            <MdStore size={16} /> Dealer Locator
                        </Link>
                        <Link to="/" className="hover:underline">Sustainability</Link>
                        <Link to="/" className="hover:underline">Contact</Link>
                    </div>
                </div>

                {/* Main Header */}
                <div className="h-[78px] px-4 md:px-8 flex justify-between items-center hidden md:flex">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-3 md:gap-4">
                        <img src="/assets/images/ar-logo-transparent.webp" alt="Aruna Traders Logo" className="w-14 h-14 object-contain" />
                        <span className="text-white text-[36px] font-bold tracking-tight">
                            Aruna Traders
                        </span>
                    </Link>

                    {/* Search Bar */}
                    <div className="flex-1 max-w-[700px] mx-8 relative">
                        <div className="flex h-[48px] bg-white rounded-lg shadow-sm relative z-50">
                            <input
                                type="text"
                                placeholder="Search for tools or accessories..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onFocus={() => setIsSearchFocused(true)}
                                onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)} // Delay for clicks
                                className="w-full h-full pl-4 pr-[70px] rounded-lg outline-none text-gray-800 text-[15px] bg-transparent focus:ring-0 border-none"
                            />
                            <button className="absolute right-1 top-1 bottom-1 w-[60px] bg-[#003B8E] text-white flex items-center justify-center rounded-md hover:bg-[#002f70] transition-colors">
                                <MdSearch size={24} />
                            </button>
                        </div>
                        
                        {/* Search Dropdown */}
                        {isSearchFocused && searchQuery.length > 0 && (
                            <div className="absolute top-[60px] left-0 w-full bg-white rounded-lg shadow-xl border border-gray-100 max-h-[400px] overflow-y-auto z-50">
                                {searchResults.length > 0 ? (
                                    <div className="py-2">
                                        {searchResults.map(product => {
                                            const imgUrl = product.images?.[0]?.url;
                                            const price = product.variants?.[0]?.price;
                                            return (
                                            <div 
                                                onMouseDown={() => {
                                                    navigate(`/product/${product.slug}`);
                                                    setSearchQuery(''); 
                                                    setIsSearchFocused(false);
                                                    if (document.activeElement instanceof HTMLElement) {
                                                        document.activeElement.blur();
                                                    }
                                                }} 
                                                key={product.id} 
                                                className="flex justify-between items-center p-3 hover:bg-gray-50 border-b border-gray-100 last:border-0 transition-colors cursor-pointer"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center flex-shrink-0 overflow-hidden">
                                                        {imgUrl ? (
                                                            <img src={imgUrl} alt={product.name} className="w-full h-full object-contain mix-blend-multiply" />
                                                        ) : (
                                                            <span className="text-xl">🔧</span>
                                                        )}
                                                    </div>
                                                    <div className="flex flex-col text-left">
                                                        <span className="text-[13px] font-bold text-[#1a2542]">{product.name}</span>
                                                        <span className="text-[12px] text-[#3b4b6b] font-medium">
                                                            {price !== undefined ? `Rs. ${Number(price).toFixed(2)}` : 'Multiple Sizes'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        )})}
                                    </div>
                                ) : (
                                    <div className="p-6 text-center text-gray-500 text-[14px]">
                                        No products found matching "{searchQuery}"
                                    </div>
                                )}
                            </div>
                        )}
                        
                        {/* Backdrop overlay */}
                        {isSearchFocused && searchQuery.length > 0 && (
                            <div className="fixed inset-0 bg-black/20 z-40" />
                        )}
                    </div>

                    {/* Icons */}
                    <div className="flex items-center gap-8 text-white">
                        <Link to="/wishlist" className="flex items-center gap-2 hover:text-gray-200 transition-colors">
                            <MdFavorite size={24} className="text-[#ff2055]" />
                            <span className="text-[14px] font-medium">Wishlist</span>
                        </Link>
                        {user ? (
                            <Link to={user.role === 'customer' ? "/account?tab=profile" : "/admin"} className="flex items-center gap-2 hover:text-gray-200 transition-colors">
                                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#8c52ff] to-[#5e1ee8] flex items-center justify-center text-white font-bold text-[11px] shadow-sm ring-1 ring-white/20">
                                    {user.full_name?.charAt(0).toUpperCase()}
                                </div>
                                <span className="text-[14px] font-medium">Account</span>
                            </Link>
                        ) : (
                            <Link to="/login" className="flex items-center gap-2 hover:text-gray-200 transition-colors">
                                <MdPerson size={24} className="text-[#8c52ff]" />
                                <span className="text-[14px] font-medium">Login</span>
                            </Link>
                        )}
                        <button 
                            onClick={() => setIsCartOpen(true)}
                            className="flex items-center gap-2 hover:text-gray-200 transition-colors"
                        >
                            <div className="relative">
                                <MdShoppingCart size={24} className="text-[#a0c4ff]" />
                                {cartTotalItems > 0 && (
                                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold h-4 min-w-[16px] px-1 rounded-full flex items-center justify-center border border-[#003B8E]">
                                        {cartTotalItems}
                                    </span>
                                )}
                            </div>
                            <span className="text-[14px] font-medium">Cart</span>
                        </button>
                    </div>
                </div>

                {/* Navigation Bar */}
                <div className="px-4 md:px-8 pb-4 hidden md:block">
                    <nav className="bg-[#0053b3] rounded-lg h-[48px] px-6 flex items-center gap-6 text-white text-[15px]">
                        <button 
                            onClick={() => setIsSidebarOpen(true)}
                            className="flex items-center justify-center cursor-pointer mr-2 hover:text-gray-200 transition-colors"
                        >
                            <MdMenu size={26} />
                        </button>
                        <Link to="/" className="font-bold border-b-2 border-white py-1">Tools</Link>
                        <Link to="/" className="hover:bg-[#004099] py-1.5 px-3 rounded transition-colors font-medium">Measuring Tools</Link>
                        <Link to="/" className="hover:bg-[#004099] py-1.5 px-3 rounded transition-colors font-medium">Accessories</Link>
                        <Link to="/" className="hover:bg-[#004099] py-1.5 px-3 rounded transition-colors font-medium">Handtools</Link>
                        <Link to="/" className="hover:bg-[#004099] py-1.5 px-3 rounded transition-colors font-medium">Service</Link>
                        <Link to="/" className="hover:bg-[#004099] py-1.5 px-3 rounded transition-colors font-medium">Innovation</Link>
                    </nav>
                </div>

                {/* Mobile Header */}
                <div className="flex md:hidden justify-between items-center px-6 py-4">
                    <Link to="/" className="flex items-center gap-3">
                        <img src="/assets/images/ar-logo-transparent.webp" alt="Aruna Traders Logo" className="w-12 h-12 object-contain" />
                        <span className="text-white text-2xl font-bold">
                            Aruna Traders
                        </span>
                    </Link>
                    <div className="flex items-center gap-4 text-white">
                        <button className="flex items-center justify-center">
                            <MdSearch size={24} />
                        </button>
                        <button 
                            onClick={() => setIsSidebarOpen(true)}
                            className="flex items-center justify-center"
                        >
                            <MdMenu size={24} />
                        </button>
                    </div>
                </div>

            </div>
            <SidebarMenu isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
        </header>
    );
}
