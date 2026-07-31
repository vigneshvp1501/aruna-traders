import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/products/ProductCard';
import SkeletonProductCard from '../components/products/SkeletonProductCard';
import { getProducts } from '../services/api';

export default function NutsAndBoltsPage() {
  // Filter state
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [selectedGrades, setSelectedGrades] = useState<string[]>([]);

  const [dbProducts, setDbProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        // Fetch products for 'bolts-nuts' category
        const res = await getProducts({ category: 'bolts-nuts' });
        if (res && res.data) {
          const products = Array.isArray(res.data) ? res.data : (res.data.data || []);
          setDbProducts(products);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Toggle filter helper
  const toggleFilter = (setState: React.Dispatch<React.SetStateAction<string[]>>, value: string) => {
    setState(prev => 
      prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]
    );
  };

  // Filter products based on selected checkboxes
  const filteredProducts = useMemo(() => {
    return dbProducts.filter(product => {
      const matchType = selectedTypes.length === 0 || selectedTypes.some(type => product.name.toLowerCase().includes(type.toLowerCase()));
      // Mock material/grade filters for now since DB data doesn't have strict schema for this yet
      const matchMaterial = selectedMaterials.length === 0;
      const matchGrade = selectedGrades.length === 0;
      
      return matchType && matchMaterial && matchGrade;
    });
  }, [dbProducts, selectedTypes, selectedMaterials, selectedGrades]);

  return (
    <div className="max-w-[1400px] mx-auto w-full px-4 md:px-8 py-6 bg-white">
      
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-[14px] text-gray-500 mb-8 border-b pb-4">
        <Link to="/" className="hover:text-[#003B8E] transition-colors">Home</Link>
        <span>/</span>
        <span className="text-[#003B8E] font-medium">Nuts & Bolts</span>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Left Sidebar Filter */}
        <aside className="w-full lg:w-[280px] shrink-0 border-r border-gray-100 pr-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-[#1a2542] text-[16px]">Filter by</h3>
            <button 
              onClick={() => {
                setSelectedTypes([]);
                setSelectedMaterials([]);
                setSelectedGrades([]);
              }}
              className="text-[#003B8E] text-[13px] font-bold hover:underline"
            >
              Clear All
            </button>
          </div>

          {/* Product Type */}
          <div className="mb-6">
            <h4 className="font-bold text-[#1a2542] text-[14px] mb-3 flex justify-between items-center cursor-pointer">
              Product Type <span>▼</span>
            </h4>
            <div className="flex flex-col gap-2.5">
              {['Allen Cap Bolt', 'Hex Bolt', 'Hex Nut', 'Washer', 'CSK Screw', 'Socket Head', 'Stud', 'Threaded Rod'].map(type => (
                <label key={type} className="flex items-center gap-3 cursor-pointer group">
                  <input 
                    type="checkbox" 
                    checked={selectedTypes.includes(type)}
                    onChange={() => toggleFilter(setSelectedTypes, type)}
                    className="w-4 h-4 rounded border-gray-300 text-[#003B8E] focus:ring-[#003B8E] cursor-pointer"
                  />
                  <span className={`text-[14px] ${selectedTypes.includes(type) ? 'text-[#003B8E] font-medium' : 'text-gray-600 group-hover:text-[#003B8E]'}`}>
                    {type}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Material */}
          <div className="mb-6">
            <h4 className="font-bold text-[#1a2542] text-[14px] mb-3 flex justify-between items-center cursor-pointer">
              Material <span>▼</span>
            </h4>
            <div className="flex flex-col gap-2.5">
              {['Carbon Steel', 'Stainless Steel', 'Alloy Steel', 'Brass'].map(mat => (
                <label key={mat} className="flex items-center gap-3 cursor-pointer group">
                  <input 
                    type="checkbox" 
                    checked={selectedMaterials.includes(mat)}
                    onChange={() => toggleFilter(setSelectedMaterials, mat)}
                    className="w-4 h-4 rounded border-gray-300 text-[#003B8E] focus:ring-[#003B8E] cursor-pointer"
                  />
                  <span className={`text-[14px] ${selectedMaterials.includes(mat) ? 'text-[#003B8E] font-medium' : 'text-gray-600 group-hover:text-[#003B8E]'}`}>
                    {mat}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Grade */}
          <div className="mb-6">
            <h4 className="font-bold text-[#1a2542] text-[14px] mb-3 flex justify-between items-center cursor-pointer">
              Grade <span>▼</span>
            </h4>
            <div className="flex flex-col gap-2.5">
              {['8.8', '10.9', '12.9'].map(grade => (
                <label key={grade} className="flex items-center gap-3 cursor-pointer group">
                  <input 
                    type="checkbox" 
                    checked={selectedGrades.includes(grade)}
                    onChange={() => toggleFilter(setSelectedGrades, grade)}
                    className="w-4 h-4 rounded border-gray-300 text-[#003B8E] focus:ring-[#003B8E] cursor-pointer"
                  />
                  <span className={`text-[14px] ${selectedGrades.includes(grade) ? 'text-[#003B8E] font-medium' : 'text-gray-600 group-hover:text-[#003B8E]'}`}>
                    {grade}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Right Side Main Content */}
        <div className="flex-1">
          
          {/* Header */}
          <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-[28px] font-bold text-[#1a2542] mb-1">Nuts & Bolts</h1>
              <p className="text-[14px] text-gray-500">High quality nuts, bolts and fastening solutions.</p>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-[14px] text-gray-500">Showing {loading ? '...' : `1–${filteredProducts.length} of ${filteredProducts.length}`} products</span>
              <select className="border border-gray-300 text-[14px] text-gray-700 py-2 px-3 rounded bg-white outline-none focus:border-[#003B8E]">
                <option>Sort by: Popularity</option>
                <option>A - Z</option>
                <option>Z - A</option>
              </select>
            </div>
          </div>

          {/* Product Grid */}
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sk) => (
                <SkeletonProductCard key={sk} />
              ))}
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map(product => {
                const firstVariant = product.variants?.[0];
                const price = firstVariant?.price || 0;
                const imageUrl = product.images?.[0]?.url || '';
                
                return (
                  <div key={product.id} className="relative">
                    {/* Wishlist Heart Icon */}
                    <div className="absolute top-4 right-4 z-10 text-gray-300 hover:text-red-500 transition-colors cursor-pointer bg-white rounded-full p-1 shadow-sm">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                      </svg>
                    </div>
                    <ProductCard 
                      id={firstVariant?.id || product.id}
                      title={product.name}
                      href={`/product/${product.slug}`}
                      imageUrl={imageUrl}
                      price={price}
                      hasVariants={product.variants && product.variants.length > 1}
                    />
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 bg-gray-50 rounded-lg border border-dashed border-gray-300">
              <span className="text-5xl mb-4">🔍</span>
              <h3 className="text-lg font-bold text-gray-700">No products found</h3>
              <p className="text-sm text-gray-500 mt-1">Try adjusting your filters.</p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
