export default function SkeletonProductCard() {
  return (
    <div className="group flex flex-col bg-white rounded-xl border border-gray-100 shadow-sm p-3 relative h-full animate-pulse">
      
      {/* Wishlist Button Skeleton */}
      <div className="absolute top-3 right-3 z-20 w-8 h-8 bg-gray-200 rounded-full"></div>

      {/* Image Container Skeleton */}
      <div className="relative w-full aspect-square mb-3 bg-gray-200 rounded-lg"></div>

      {/* Product Info Skeleton */}
      <div className="flex flex-col flex-1 text-left">
        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2 mb-3"></div>
        
        <div className="mt-auto pt-2">
          <div className="flex items-end justify-between">
            {/* Price Column Skeleton */}
            <div className="flex flex-col justify-end min-h-[40px] gap-1">
              <div className="h-3 bg-gray-200 rounded w-12"></div>
              <div className="h-5 bg-gray-200 rounded w-20"></div>
            </div>

            {/* Action Button Column Skeleton */}
            <div className="ml-2 flex-shrink-0">
              <div className="h-8 w-16 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
