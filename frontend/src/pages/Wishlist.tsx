import { useWishlist } from '../hooks/useWishlist';
import ProductCard from '../components/products/ProductCard';
import { MdFavoriteBorder } from 'react-icons/md';
import { Link } from 'react-router-dom';

export default function Wishlist() {
  const { wishlistItems } = useWishlist();

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-3">
          <MdFavoriteBorder className="w-8 h-8 text-[#ff2055]" /> My Wishlist
        </h1>

        {wishlistItems.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-16 text-center">
            <MdFavoriteBorder className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-700 mb-2">Your wishlist is empty</h2>
            <p className="text-gray-500 mb-6">Explore our products and find something you love!</p>
            <Link 
              to="/" 
              className="inline-flex items-center justify-center h-12 px-8 rounded-lg bg-[#003B8E] text-white font-bold hover:bg-[#002f70] transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {wishlistItems.map(item => (
              <ProductCard 
                key={item.id}
                id={item.id}
                title={item.title}
                price={item.price}
                originalPrice={item.originalPrice}
                imageUrl={item.imageUrl}
                href={item.href}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
