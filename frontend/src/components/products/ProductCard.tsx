import { useCart } from '../../hooks/useCart';
import { useWishlist } from '../../hooks/useWishlist';
import { Link } from 'react-router-dom';
import { MdFavoriteBorder, MdFavorite } from 'react-icons/md';

export interface ProductCardProps {
  id: string;
  title: string;
  price?: number;
  originalPrice?: number;
  discountPercentage?: number;
  status?: 'Sale' | 'Sold out' | 'New' | null;
  imageUrl: string;
  isMasterProduct?: boolean;
  description?: string;
  href?: string;
  hasVariants?: boolean;
}

export default function ProductCard({
  id,
  title,
  price,
  originalPrice,
  discountPercentage,
  status,
  imageUrl,
  isMasterProduct = false,
  description,
  href,
  hasVariants = false
}: ProductCardProps) {
  
  const { addToCart, cartItems, updateQuantity } = useCart();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();
  
  const isWishlisted = isInWishlist(id);
  const cartItem = cartItems.find(item => item.id === id);
  const quantityInCart = cartItem ? cartItem.quantity : 0;
  
  // Format currency
  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(amount);
  };

  return (
    <div className="group flex flex-col bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all p-3 relative h-full">
      
      {/* Wishlist Button */}
      <button 
        onClick={(e) => {
          e.preventDefault();
          if (isWishlisted) {
            removeFromWishlist(id);
          } else {
            addToWishlist({ id, title, price, originalPrice, imageUrl, href });
          }
        }}
        className="absolute top-3 right-3 z-20 w-8 h-8 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm text-gray-400 hover:text-[#ff2055] transition-colors"
      >
        {isWishlisted ? (
          <MdFavorite className="w-5 h-5 text-[#ff2055]" />
        ) : (
          <MdFavoriteBorder className="w-5 h-5" />
        )}
      </button>

      {/* Image Container */}
      <Link to={href || `/product/${id}`} className="relative w-full aspect-square mb-3 bg-gray-50/50 rounded-lg flex items-center justify-center p-2">
        {/* Status Tag */}
        {status && (
          <div className="absolute top-2 left-0 z-10">
            {status === 'Sale' && (
              <span className="bg-[#4a72d4] text-white text-[11px] font-bold px-2 py-0.5 rounded-r-md shadow-sm">
                Sale
              </span>
            )}
            {status === 'Sold out' && (
              <span className="bg-gray-200 text-gray-600 text-[11px] font-bold px-2 py-0.5 rounded-r-md shadow-sm">
                Sold out
              </span>
            )}
            {status === 'New' && (
              <span className="bg-green-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-r-md shadow-sm">
                New
              </span>
            )}
          </div>
        )}
        
        {/* Product Image */}
        <div className="w-full h-full flex items-center justify-center overflow-hidden">
          {imageUrl ? (
            <img 
              src={imageUrl} 
              alt={title} 
              loading="lazy"
              className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-300 mix-blend-multiply" 
            />
          ) : (
            <div className="w-[120px] h-[120px] bg-gray-100 rounded-md flex items-center justify-center text-gray-400">
              <span className="text-4xl">🔧</span>
            </div>
          )}
        </div>
      </Link>

      {/* Product Info */}
      <div className="flex flex-col flex-1 text-left">
        <Link to={href || `/product/${id}`}>
          <h3 className="text-[#1a2542] text-[13px] font-bold leading-tight uppercase tracking-wide mb-2 line-clamp-2 hover:text-[#003B8E] transition-colors">
            {title}
          </h3>
          
          {isMasterProduct && description && (
             <p className="text-[#3b4b6b] text-[12px] mb-3 line-clamp-2">{description}</p>
          )}
        </Link>
        
        <div className="mt-auto pt-2">
          {isMasterProduct ? (
            /* Master Product (Size Variations) - Full width button */
            <Link 
              to={href || `/product/${id}`}
              className="w-full py-2.5 rounded-lg border border-[#1a2542] text-[#1a2542] hover:bg-[#1a2542] hover:text-white bg-transparent text-[14px] font-bold transition-colors text-center block"
            >
              Select Size
            </Link>
          ) : (
            /* Single Product - Price and Zepto style ADD button */
            <div className="flex items-end justify-between">
              
              {/* Price Column */}
              <div className="flex flex-col justify-end min-h-[40px]">
                {price !== undefined && !hasVariants && (
                  <>
                    {originalPrice && (
                      <div className="text-gray-400 text-[11px] line-through leading-none mb-1">
                        {formatPrice(originalPrice)}
                      </div>
                    )}
                    <div className="flex items-center gap-1.5 leading-none">
                      <span className="text-[#1a2542] text-[15px] font-extrabold">
                        {formatPrice(price)}
                      </span>
                      {discountPercentage && (
                        <span className="text-green-600 text-[11px] font-bold bg-green-50 px-1 rounded">
                          {discountPercentage}% OFF
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* Action Button Column */}
              <div className="ml-2 flex-shrink-0">
                {status === 'Sold out' ? (
                  <button 
                    disabled
                    className="h-8 px-4 rounded border border-gray-200 text-gray-400 bg-gray-50 cursor-not-allowed text-[13px] font-bold uppercase"
                  >
                    Out
                  </button>
                ) : hasVariants ? (
                  <Link 
                    to={href || `/product/${id}`}
                    className="h-8 px-3 rounded border border-[#003B8E] text-[#003B8E] hover:bg-[#003B8E] hover:text-white bg-white shadow-sm flex items-center justify-center text-[11px] font-extrabold transition-colors uppercase tracking-wider whitespace-nowrap"
                  >
                    Select Size
                  </Link>
                ) : quantityInCart > 0 ? (
                  <div className="h-8 flex items-center justify-between rounded border border-[#ff2055] bg-[#ff2055] overflow-hidden shadow-sm min-w-[72px]">
                    <button 
                      onClick={(e) => {
                        e.preventDefault();
                        updateQuantity(id, quantityInCart - 1);
                      }}
                      className="w-7 h-full text-white hover:bg-[#e01445] transition-colors font-bold text-[15px] flex items-center justify-center"
                    >
                      -
                    </button>
                    <span className="text-white text-[13px] font-extrabold px-1">
                      {quantityInCart}
                    </span>
                    <button 
                      onClick={(e) => {
                        e.preventDefault();
                        updateQuantity(id, quantityInCart + 1);
                      }}
                      className="w-7 h-full text-white hover:bg-[#e01445] transition-colors font-bold text-[15px] flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={(e) => {
                      e.preventDefault();
                      if (price !== undefined) {
                        addToCart({ id, title, price, imageUrl });
                      }
                    }}
                    className="h-8 px-5 rounded border border-[#ff2055] text-[#ff2055] hover:bg-[#ff2055] hover:text-white bg-white shadow-sm cursor-pointer text-[13px] font-extrabold transition-colors uppercase tracking-wider"
                  >
                    Add
                  </button>
                )}
              </div>
              
            </div>
          )}
        </div>
        
      </div>
    </div>
  );
}
