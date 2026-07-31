import { useState, useMemo, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { getProductBySlug } from '../services/api';

export default function SubCategory() {
  const { subcategoryId } = useParams<{ subcategoryId: string }>();
  const { addToCart } = useCart();
  
  const [productFamily, setProductFamily] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Selection State
  const [selectedDiameter, setSelectedDiameter] = useState<string>('');
  const [selectedLengthId, setSelectedLengthId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(0);
  const [showValidationError, setShowValidationError] = useState<boolean>(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        if (subcategoryId) {
          const res = await getProductBySlug(subcategoryId);
          if (res && res.data) {
            setProductFamily(res.data);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [subcategoryId]);

  // Derived data based on DB variants
  // We expect variants to have attributes: { diameter: "10mm", length: "50mm" }
  const uniqueDiameters = useMemo(() => {
    if (!productFamily?.variants) return [];
    const diams = new Set<string>();
    productFamily.variants.forEach((v: any) => {
      if (v.attributes?.diameter) diams.add(v.attributes.diameter);
    });
    return Array.from(diams);
  }, [productFamily]);

  const availableLengths = useMemo(() => {
    if (!productFamily?.variants || !selectedDiameter) return [];
    return productFamily.variants
      .filter((v: any) => v.attributes?.diameter === selectedDiameter)
      .map((v: any) => ({
        id: v.id,
        length: v.attributes?.length || 'Unknown',
        price: v.price
      }));
  }, [productFamily, selectedDiameter]);

  const selectedVariant = useMemo(() => {
    if (!selectedLengthId) return null;
    return availableLengths.find((l: any) => l.id === selectedLengthId) || null;
  }, [availableLengths, selectedLengthId]);

  // Handlers
  const handleDiameterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedDiameter(e.target.value);
    setSelectedLengthId(''); // Reset length when diameter changes
    setShowValidationError(false);
  };

  const handleLengthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedLengthId(e.target.value);
    setShowValidationError(false);
  };

  const handleQuantityChange = (delta: number) => {
    setQuantity(prev => Math.max(0, prev + delta));
  };

  const handleAddToCart = () => {
    if (!selectedDiameter || !selectedVariant) {
      setShowValidationError(true);
      return;
    }

    for(let i = 0; i < quantity; i++) {
      addToCart({
        id: productFamily.id, // For cart grouping
        variantId: selectedVariant.id, // The specific size
        title: `${productFamily?.name} - ${selectedDiameter} x ${selectedVariant.length}`,
        price: selectedVariant.price,
        imageUrl: productFamily?.images?.[0]?.url || '',
      });
    }
    
    // Reset selections after adding to cart
    setSelectedDiameter('');
    setSelectedLengthId('');
    setQuantity(0);
    setShowValidationError(false);
  };

  const titleFormat = subcategoryId ? subcategoryId.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') : 'Products';

  if (loading) {
    return (
      <div className="max-w-[1400px] mx-auto w-full px-4 md:px-8 py-8">
        <div className="flex flex-col md:flex-row gap-8 mb-10 bg-white p-6 rounded-xl border border-gray-100 shadow-sm animate-pulse">
          <div className="w-full md:w-1/3 max-w-[400px] h-[400px] bg-gray-200 rounded-lg"></div>
          <div className="flex-1 max-w-[600px]">
            <div className="h-10 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="h-6 bg-gray-200 rounded w-1/2 mb-6"></div>
            <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6 mb-8"></div>
            <div className="h-12 bg-gray-200 rounded w-full mb-6"></div>
            <div className="h-12 bg-gray-200 rounded w-full mb-6"></div>
            <div className="h-16 bg-gray-200 rounded w-1/3"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!productFamily) {
    return (
      <div className="max-w-[1400px] mx-auto w-full px-4 md:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-[32px] font-bold text-[#1a2542]">{titleFormat}</h1>
          <div className="w-16 h-1 bg-[#ff9900] mt-4 rounded-full"></div>
        </div>
        <div className="min-h-[30vh] flex items-center justify-center border border-dashed border-gray-300 rounded-lg">
          <p className="text-gray-500 font-medium text-lg">Catalog sizes for {titleFormat} are being updated.</p>
        </div>
      </div>
    );
  }

  // Check if both selections are complete
  const isSelectionComplete = selectedDiameter !== '' && selectedLengthId !== '';
  const imageUrl = productFamily.images?.[0]?.url || '';

  return (
    <div className="max-w-[1400px] mx-auto w-full px-4 md:px-8 py-8 animate-fade-in">
      
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-[14px] text-gray-500 mb-8 pb-4">
        <Link to="/" className="hover:text-[#003B8E] transition-colors">Home</Link>
        <span>/</span>
        <Link to="/products/bolts-nuts" className="hover:text-[#003B8E] transition-colors">Bolts & Nuts</Link>
        <span>/</span>
        <span className="text-[#003B8E] font-medium">{productFamily.name}</span>
      </div>

      {/* Product Family Layout */}
      <div className="flex flex-col md:flex-row gap-8 mb-10 bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
        
        {/* Product Image */}
        <div className="w-full md:w-1/3 max-w-[400px] h-[400px] bg-white border border-gray-200 rounded-lg overflow-hidden flex items-center justify-center p-4 self-start relative">
           {imageUrl ? (
              <img 
                src={imageUrl} 
                alt={productFamily.name} 
                className="w-full h-full object-contain mix-blend-multiply"
              />
           ) : (
              <div className="text-center text-gray-400">
                <span className="text-6xl block mb-2">🔩</span>
                <span className="text-sm font-medium">Image Not Available</span>
              </div>
           )}
           <Link to={`/product/${productFamily.slug}`} className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur text-[#003B8E] text-xs font-bold py-1.5 px-4 rounded-full shadow border border-blue-100 hover:bg-blue-50 transition-colors">
             View Full Details
           </Link>
        </div>

        {/* Product Info & Dropdowns */}
        <div className="w-full md:w-2/3 flex flex-col justify-start">
          <h1 className="text-[36px] font-bold text-[#1a2542] leading-tight mb-2">
            {productFamily.name}
          </h1>
          
          <div className="mb-6 border-b border-gray-100 pb-4">
             <div className="text-[16px] text-gray-700 font-medium">
               Grade: <span className="font-bold text-[#1a2542]">12.9 (Fixed)</span>
             </div>
             <p className="mt-2 text-gray-500 text-sm max-w-[500px]">
               {productFamily.description}
             </p>
          </div>
          
          {/* Price Display */}
          <div className="mb-8 bg-gray-50 p-4 rounded-lg border border-gray-200 inline-block w-fit min-w-[250px]">
             <div className="text-sm text-gray-500 mb-1">Price per piece</div>
             <div className="text-[32px] font-bold text-[#003B8E]">
               {selectedVariant ? `₹ ${selectedVariant.price}` : '₹ --.--'}
             </div>
          </div>

          <div className="max-w-[500px] space-y-6">
            
            {/* Validation Message */}
            {showValidationError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-md text-sm font-medium flex items-center gap-2">
                <span>⚠️</span> Please select both a Diameter and a Length before adding to cart.
              </div>
            )}

            {/* Diameter Dropdown */}
            <div>
              <label className="block text-[#1a2542] font-bold mb-2">1. Select Diameter</label>
              <select 
                value={selectedDiameter} 
                onChange={handleDiameterChange}
                className="w-full border border-gray-300 rounded-lg p-3 text-[#1a2542] outline-none focus:border-[#003B8E] focus:ring-1 focus:ring-[#003B8E] transition-all bg-white"
              >
                <option value="" disabled>Select Diameter</option>
                {uniqueDiameters.map(d => (
                  <option key={d as string} value={d as string}>{d as string}</option>
                ))}
              </select>
            </div>

            {/* Length Dropdown */}
            <div>
              <label className="block text-[#1a2542] font-bold mb-2 flex justify-between">
                <span>2. Select Length</span>
                {selectedDiameter && <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded">Available for {selectedDiameter}</span>}
              </label>
              <select 
                value={selectedLengthId} 
                onChange={handleLengthChange}
                disabled={!selectedDiameter}
                className={`w-full border rounded-lg p-3 outline-none transition-all ${
                  !selectedDiameter 
                    ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed' 
                    : 'border-gray-300 bg-white text-[#1a2542] focus:border-[#003B8E] focus:ring-1 focus:ring-[#003B8E]'
                }`}
              >
                <option value="" disabled>
                  {!selectedDiameter ? 'Select Diameter First' : 'Select Length'}
                </option>
                {availableLengths.map((l: any) => (
                  <option key={l.id} value={l.id}>{l.length}</option>
                ))}
              </select>
            </div>

            {/* Quantity */}
            <div>
              <label className="block text-[#1a2542] font-bold mb-2">3. Quantity</label>
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden bg-white w-[140px] h-[48px]">
                  <button 
                    onClick={() => handleQuantityChange(-1)}
                    className="flex-1 h-full flex items-center justify-center text-gray-600 hover:bg-gray-100 font-bold text-xl transition-colors"
                  >
                    -
                  </button>
                  <span className="flex-1 text-center font-bold text-[#1a2542]">
                    {quantity}
                  </span>
                  <button 
                    onClick={() => handleQuantityChange(1)}
                    className="flex-1 h-full flex items-center justify-center text-gray-600 hover:bg-gray-100 font-bold text-xl transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Add to Cart Button */}
            <div className="pt-4">
              <button 
                onClick={handleAddToCart}
                disabled={!isSelectionComplete || quantity === 0}
                className={`w-full py-4 rounded-lg font-bold text-[16px] transition-all duration-300 flex items-center justify-center gap-2 ${
                  isSelectionComplete && quantity > 0
                    ? 'bg-[#ff9900] text-[#111] hover:bg-[#e68a00] hover:shadow-lg cursor-pointer transform hover:-translate-y-1' 
                    : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                }`}
              >
                {!isSelectionComplete ? 'Select Diameter & Length' : quantity === 0 ? 'Select Quantity' : 'Add to Cart'}
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
