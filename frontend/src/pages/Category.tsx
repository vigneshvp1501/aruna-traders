import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import ProductCard from '../components/products/ProductCard';
import SkeletonProductCard from '../components/products/SkeletonProductCard';
import { getProducts } from '../services/api';

export default function Category() {
  const { categoryId } = useParams<{ categoryId: string }>();
  const [dbProducts, setDbProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        if (categoryId) {
          const res = await getProducts({ category: categoryId });
          if (res && res.data) {
            const products = Array.isArray(res.data) ? res.data : (res.data.data || []);
            setDbProducts(products);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [categoryId]);

  const titleFormat = categoryId ? categoryId.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') : 'Products';

  if (loading) {
    return (
      <div className="max-w-[1400px] mx-auto w-full px-4 md:px-8 py-8 animate-fade-in">
        <div className="mb-8">
          <h1 className="text-[32px] font-bold text-[#1a2542]">{titleFormat}</h1>
          <div className="w-16 h-1 bg-[#ff9900] mt-4 rounded-full"></div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((sk) => (
            <SkeletonProductCard key={sk} />
          ))}
        </div>
      </div>
    );
  }

  if (dbProducts.length === 0) {
    return (
      <div className="max-w-[1400px] mx-auto w-full px-4 md:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-[32px] font-bold text-[#1a2542]">{titleFormat}</h1>
          <div className="w-16 h-1 bg-[#ff9900] mt-4 rounded-full"></div>
        </div>
        <div className="min-h-[30vh] flex items-center justify-center border border-dashed border-gray-300 rounded-lg">
          <div className="text-center">
            <span className="text-5xl block mb-4">🔍</span>
            <p className="text-gray-500 font-medium text-lg">No products found in this category.</p>
          </div>
        </div>
      </div>
    );
  }

  const catName = dbProducts[0]?.category?.name || titleFormat;
  return (
    <div className="max-w-[1400px] mx-auto w-full px-4 md:px-8 py-8 animate-fade-in">
      
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-[14px] text-gray-500 mb-8 pb-4">
        <Link to="/" className="hover:text-[#003B8E] transition-colors">Home</Link>
        <span>/</span>
        <span className="text-[#003B8E] font-medium">{catName}</span>
      </div>

      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-[32px] font-bold text-[#1a2542]">{catName}</h1>
          <div className="w-16 h-1 bg-[#ff9900] mt-4 rounded-full"></div>
        </div>
        <span className="text-[14px] text-gray-500">{dbProducts.length} Products Available</span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {dbProducts.map(p => {
          const firstVariant = p.variants?.[0];
          const price = firstVariant?.price || 0;
          const imageUrl = p.images?.[0]?.url || '';
          return (
            <div key={p.id} className="relative">
              <ProductCard 
                id={firstVariant?.id || p.id}
                title={p.name}
                href={`/product/${p.slug}`}
                imageUrl={imageUrl}
                price={price}
                hasVariants={p.variants && p.variants.length > 1}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
