import { useState, useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MdShoppingCart, MdFavoriteBorder, MdFavorite, MdShare, MdCheck, MdSecurity, MdFlashOn, MdBuild } from 'react-icons/md';
import { useCart } from '../hooks/useCart';
import { useWishlist } from '../hooks/useWishlist';
import toast from 'react-hot-toast';
import { getProductBySlug } from '../services/api';

export default function ProductDetail() {
  const { productId } = useParams<{ productId: string }>();
  const { addToCart, cartItems, updateQuantity } = useCart();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();
  
  const [dbProduct, setDbProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        if (productId) {
          const res = await getProductBySlug(productId);
          if (res && res.data) {
            setDbProduct(res.data);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [productId]);

  useEffect(() => {
    document.title = 'DEWALT DWE8200PL-B1 850W 100mm Angle Grinder | Professional Electric Grinder | Aruna Traders';
    
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement('meta');
      metaDescription.setAttribute('name', 'description');
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute('content', 'Buy the DEWALT DWE8200PL-B1 850W 100mm Angle Grinder for professional cutting, grinding, rust removal, and fabrication. Lightweight, powerful 12,000 RPM motor with ergonomic design. Available at Aruna Traders.');
    
    return () => {
      document.title = 'Aruna Traders | Industrial E-Commerce';
    };
  }, []);

  const [selectedAttributes, setSelectedAttributes] = useState<Record<string, string>>({});

  const attributeKeys = useMemo(() => {
    if (!dbProduct?.variants) return [];
    const keys = new Set<string>();
    dbProduct.variants.forEach((v: any) => {
      if (v.attributes) {
        Object.keys(v.attributes).forEach(k => keys.add(k));
      }
    });
    const keysArray = Array.from(keys);
    keysArray.sort((a, b) => {
      if (a === 'diameter' && b === 'length') return -1;
      if (a === 'length' && b === 'diameter') return 1;
      return 0;
    });
    return keysArray;
  }, [dbProduct]);

  const handleSelectAttribute = (key: string, value: string) => {
    setSelectedAttributes(prev => {
      const updated = { ...prev, [key]: value };
      if (key === 'diameter') {
        delete updated['length'];
      }
      return updated;
    });
  };

  const selectedVariant = useMemo(() => {
    if (!dbProduct?.variants || attributeKeys.length === 0) return dbProduct?.variants?.[0];
    const hasAllAttributes = attributeKeys.every(k => selectedAttributes[k]);
    if (!hasAllAttributes) return null;
    return dbProduct.variants.find((v: any) => {
      if (!v.attributes) return false;
      return attributeKeys.every(k => v.attributes[k] === selectedAttributes[k]);
    });
  }, [dbProduct, selectedAttributes, attributeKeys]);

  const displayPrice = selectedVariant ? selectedVariant.price : (dbProduct?.variants?.[0]?.price || 0);
  const displayMrp = displayPrice * 1.5;

  // No mock fallback in production
  const product = useMemo(() => {
    if (!dbProduct) return null;
    return {
      id: dbProduct.id,
      title: dbProduct.name,
      price: displayPrice,
      mrp: displayMrp,
      images: dbProduct.images?.map((img: any) => img.url) || [],
      brand: dbProduct.brand?.name || 'Generic',
      overview: dbProduct.description,
      availability: (dbProduct.variants?.[0]?.stock > 0) ? 'In Stock' : 'Out of Stock',
      category: {
        title: dbProduct.category?.name || 'Category',
        href: `/products/${dbProduct.category?.slug}`
      },
      subcategory: null as { title: string, href: string } | null,
      highlights: [],
      keyFeatures: dbProduct.description ? [dbProduct.description] : [],
      specs: dbProduct.variants?.[0]?.attributes ? Object.entries(dbProduct.variants[0].attributes).map(([k, v]) => ({ label: k, value: String(v) })) : [],
      applications: [],
      industries: [],
      packageContents: [],
      recommendedAccessories: []
    };
  }, [dbProduct, displayPrice, displayMrp]);

  const availableTabs = useMemo(() => {
    if (!product) return [];
    const tabs = [];
    if (product.keyFeatures?.length > 0) tabs.push('description');
    if (product.specs?.length > 0) tabs.push('specifications');
    if (product.applications?.length > 0 || product.industries?.length > 0) tabs.push('applications');
    if (product.packageContents?.length > 0 || product.recommendedAccessories?.length > 0) tabs.push('accessories');
    return tabs;
  }, [product]);

  const [activeTab, setActiveTab] = useState(availableTabs[0] || 'description');
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    if (availableTabs.length > 0 && !availableTabs.includes(activeTab)) {
      setActiveTab(availableTabs[0]);
    }
  }, [availableTabs, activeTab]);

  if (loading) {
    return <div className="min-h-[50vh] flex items-center justify-center">Loading...</div>;
  }

  if (!product) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <h2 className="text-2xl font-bold text-gray-500">Product not found</h2>
      </div>
    );
  }

  const cartItem = (product && selectedVariant) 
    ? cartItems.find(item => item.variantId === selectedVariant.id)
    : (product ? cartItems.find(item => item.id === product.id) : undefined);
    
  const quantityInCart = cartItem ? cartItem.quantity : 0;
  
  const isWishlisted = product ? isInWishlist(product.id) : false;

  const handleAddToCart = () => {
    if (attributeKeys.length > 0 && !selectedVariant) {
      toast.error('Please select all options before adding to cart');
      return;
    }
    
    const targetVariantId = selectedVariant?.id || dbProduct?.variants?.[0]?.id;
    addToCart({
      id: targetVariantId || product.id,
      variantId: targetVariantId,
      title: selectedVariant && selectedVariant.attributes 
        ? `${product.title} - ${selectedVariant.attributes.diameter ? selectedVariant.attributes.diameter.replace('mm','') + ' x ' + (selectedVariant.attributes.length || '').replace('mm','') + ' mm' : Object.values(selectedVariant.attributes).join(' ')}` 
        : product.title,
      price: product.price,
      imageUrl: product.images[0]
    });
    toast.success(`Item added to cart!`);
  };

  return (
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumbs */}
        <nav className="flex text-sm text-gray-500 mb-8" aria-label="Breadcrumb">
          <ol className="inline-flex items-center space-x-1 md:space-x-3">
            <li className="inline-flex items-center">
              <Link to="/" className="hover:text-[#003B8E] transition-colors">Home</Link>
            </li>
            {product.category && (
              <li>
                <div className="flex items-center">
                  <span className="mx-2">/</span>
                  <Link to={product.category.href} className="hover:text-[#003B8E] transition-colors">{product.category.title}</Link>
                </div>
              </li>
            )}
            {product.subcategory && (
              <li>
                <div className="flex items-center">
                  <span className="mx-2">/</span>
                  <Link to={product.subcategory.href} className="hover:text-[#003B8E] transition-colors">{product.subcategory.title}</Link>
                </div>
              </li>
            )}
            <li aria-current="page">
              <div className="flex items-center">
                <span className="mx-2">/</span>
                <span className="text-gray-900 font-medium truncate max-w-[200px] sm:max-w-none">{product.title}</span>
              </div>
            </li>
          </ol>
        </nav>

        {/* Product Highlights Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
            
            {/* Image Gallery */}
            <div className="p-8 lg:border-r border-gray-200 flex flex-col">
              <div className="relative aspect-square rounded-xl overflow-hidden bg-gray-100 mb-6 flex-grow flex items-center justify-center">
                {product.images && product.images.length > 0 ? (
                  <img 
                    src={product.images[activeImage]} 
                    alt={product.title}
                    className="w-full h-full object-contain mix-blend-multiply"
                  />
                ) : (
                  <span className="text-6xl text-gray-400">🔧</span>
                )}
                <div className="absolute top-4 left-4 bg-[#ff9900] text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  Professional Grade
                </div>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-2">
                {product.images && product.images.map((img: string, idx: number) => (
                  <button 
                    key={idx}
                    onClick={() => setActiveImage(idx)}
                    className={`w-20 h-20 rounded-lg border-2 overflow-hidden flex-shrink-0 bg-gray-50 transition-all ${activeImage === idx ? 'border-[#003B8E]' : 'border-transparent hover:border-gray-300'}`}
                  >
                    <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-contain mix-blend-multiply" />
                  </button>
                ))}
              </div>
            </div>

            {/* Product Info */}
            <div className="p-8 lg:p-12 flex flex-col">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-bold text-gray-500 tracking-widest uppercase">{product.brand}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 leading-tight mb-4">
                {product.title}
              </h1>
              
              <p className="text-gray-600 mb-6 leading-relaxed">
                {product.overview}
              </p>

              <div className="flex items-center gap-4 mb-8">
                <div className="flex flex-col">
                  <span className="text-4xl font-extrabold text-[#003B8E]">₹{product.price.toLocaleString('en-IN')}</span>
                  <span className="text-sm text-gray-500">M.R.P.: <span className="line-through">₹{product.mrp.toLocaleString('en-IN')}</span> ({(100 - (product.price/product.mrp)*100).toFixed(0)}% OFF)</span>
                </div>
                <div className="ml-auto">
                  <span className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 px-3 py-1.5 rounded-full text-sm font-medium border border-green-200">
                    <MdCheck className="w-4 h-4" /> {product.availability}
                  </span>
                </div>
              </div>

              {/* Variant Selection */}
              {attributeKeys.length > 0 && (
                <div className="mb-8 space-y-6">
                  {attributeKeys.map(key => {
                    const availableValues = new Set<string>();
                    dbProduct.variants.forEach((v: any) => {
                      if (!v.attributes || !v.attributes[key]) return;
                      if (key === 'length' && selectedAttributes['diameter'] && attributeKeys.includes('diameter')) {
                        if (v.attributes['diameter'] !== selectedAttributes['diameter']) return;
                      }
                      availableValues.add(String(v.attributes[key]));
                    });

                    const isDisabled = key === 'length' && !selectedAttributes['diameter'] && attributeKeys.includes('diameter');

                    return (
                      <div key={key}>
                        <h3 className="text-sm font-bold text-gray-900 mb-3 capitalize">
                          Select {key}
                        </h3>
                        <div className="flex flex-wrap gap-3">
                          {Array.from(availableValues).sort((a, b) => {
                            const numA = parseFloat(a);
                            const numB = parseFloat(b);
                            if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
                            return a.localeCompare(b);
                          }).map(val => (
                            <button
                              key={val}
                              disabled={isDisabled}
                              onClick={() => handleSelectAttribute(key, val)}
                              className={`px-4 py-2 border rounded-md text-sm font-medium transition-colors ${
                                isDisabled ? 'opacity-50 cursor-not-allowed bg-gray-100 border-gray-200 text-gray-400'
                                : selectedAttributes[key] === val
                                ? 'border-[#003B8E] bg-blue-50 text-[#003B8E]'
                                : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                              }`}
                            >
                              {val}
                            </button>
                          ))}
                        </div>
                        {isDisabled && (
                          <p className="text-xs text-red-500 mt-2">Please select diameter first.</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                {quantityInCart > 0 ? (
                  <div className="flex-1 flex items-center justify-between border-2 border-[#003B8E] bg-[#003B8E] rounded-lg overflow-hidden h-14 shadow-lg shadow-blue-900/20">
                    <button 
                      onClick={() => updateQuantity(cartItem?.variantId || product.id, quantityInCart - 1)} 
                      className="w-16 h-full text-white hover:bg-[#002f70] transition-colors font-bold text-2xl flex items-center justify-center"
                    >
                      -
                    </button>
                    <span className="text-white text-xl font-extrabold flex-1 text-center">
                      {quantityInCart}
                    </span>
                    <button 
                      onClick={() => updateQuantity(cartItem?.variantId || product.id, quantityInCart + 1)} 
                      className="w-16 h-full text-white hover:bg-[#002f70] transition-colors font-bold text-2xl flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={handleAddToCart}
                    disabled={attributeKeys.length > 0 && !selectedVariant}
                    className={`flex-1 h-14 rounded-lg font-bold text-lg flex items-center justify-center gap-2 transition-colors shadow-lg ${
                      attributeKeys.length > 0 && !selectedVariant 
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none' 
                      : 'bg-[#003B8E] hover:bg-[#002f70] text-white shadow-blue-900/20'
                    }`}
                  >
                    <MdShoppingCart className="w-5 h-5" /> 
                    {attributeKeys.length > 0 && !selectedVariant ? 'Select Options' : 'Add to Cart'}
                  </button>
                )}
                <button 
                  onClick={() => {
                    if (isWishlisted) {
                      removeFromWishlist(product.id);
                    } else {
                      addToWishlist({
                        id: product.id,
                        title: product.title,
                        price: product.price,
                        originalPrice: product.mrp,
                        imageUrl: product.images[0],
                        href: `/product/${product.id}`
                      });
                    }
                  }}
                  className="h-14 w-14 border border-gray-300 rounded-lg flex items-center justify-center text-gray-600 hover:bg-gray-50 hover:text-[#ff2055] transition-colors"
                >
                  {isWishlisted ? (
                    <MdFavorite className="w-6 h-6 text-[#ff2055]" />
                  ) : (
                    <MdFavoriteBorder className="w-6 h-6" />
                  )}
                </button>
                <button className="h-14 w-14 border border-gray-300 rounded-lg flex items-center justify-center text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors">
                  <MdShare className="w-6 h-6" />
                </button>
              </div>

              {product.highlights && product.highlights.length > 0 && (
                <div className="mt-auto grid grid-cols-2 gap-4 pt-6 border-t border-gray-100">
                  {product.highlights.map((highlight: any, idx: number) => (
                    <div key={idx} className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${highlight.iconBg} ${highlight.iconColor}`}>
                        {highlight.icon === 'security' && <MdSecurity className="w-5 h-5" />}
                        {highlight.icon === 'flash' && <MdFlashOn className="w-5 h-5" />}
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 text-sm">{highlight.title}</h4>
                        <p className="text-xs text-gray-500">{highlight.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Detailed Info Tabs */}
        {availableTabs.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="flex overflow-x-auto border-b border-gray-200 hide-scrollbar">
              {availableTabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-8 py-5 text-sm font-bold uppercase tracking-wider whitespace-nowrap transition-colors relative ${activeTab === tab ? 'text-[#003B8E]' : 'text-gray-500 hover:text-gray-900'}`}
              >
                {tab === 'description' && 'Key Features'}
                {tab === 'specifications' && 'Technical Specs'}
                {tab === 'applications' && 'Applications & Industries'}
                {tab === 'accessories' && 'Box & Accessories'}
                {activeTab === tab && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#ff9900] rounded-t-full"></div>
                )}
              </button>
            ))}
          </div>

          <div className="p-8 lg:p-12">
            {activeTab === 'description' && (
              <div className="animate-fadeIn">
                <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <MdBuild className="w-6 h-6 text-[#003B8E]" /> Product Advantages
                </h3>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {product.keyFeatures?.map((feature: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100">
                      <div className="mt-0.5 w-5 h-5 rounded-full bg-[#003B8E] text-white flex items-center justify-center flex-shrink-0">
                        <MdCheck className="w-3 h-3" />
                      </div>
                      <span className="text-gray-700 font-medium">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activeTab === 'specifications' && (
              <div className="animate-fadeIn">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Technical Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-0 border-t border-gray-200">
                  {product.specs?.map((spec: { label: string, value: string }, idx: number) => (
                    <div key={idx} className="flex py-4 border-b border-gray-200">
                      <span className="w-1/2 text-gray-500 font-medium">{spec.label}</span>
                      <span className="w-1/2 text-gray-900 font-semibold">{spec.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'applications' && (
              <div className="animate-fadeIn grid grid-cols-1 lg:grid-cols-2 gap-12">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-6">Suitable Applications</h3>
                  <div className="flex flex-wrap gap-2">
                    {product.applications?.map((app: string, idx: number) => (
                      <span key={idx} className="bg-blue-50 text-blue-800 border border-blue-100 px-4 py-2 rounded-full text-sm font-medium">
                        {app}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-6">Recommended Industries</h3>
                  <div className="flex flex-wrap gap-2">
                    {product.industries?.map((ind: string, idx: number) => (
                      <span key={idx} className="bg-gray-100 text-gray-700 border border-gray-200 px-4 py-2 rounded-full text-sm font-medium">
                        {ind}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'accessories' && (
              <div className="animate-fadeIn grid grid-cols-1 lg:grid-cols-2 gap-12">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-6">Package Contents</h3>
                  <ul className="space-y-3">
                    {product.packageContents?.map((item: string, idx: number) => (
                      <li key={idx} className="flex items-center gap-3 text-gray-700">
                        <div className="w-2 h-2 rounded-full bg-[#ff9900]"></div>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-6">Recommended Accessories</h3>
                  <ul className="grid grid-cols-2 gap-3">
                    {product.recommendedAccessories?.map((acc: string, idx: number) => (
                      <li key={idx} className="flex items-center gap-2 text-gray-600 text-sm">
                        <MdCheck className="w-4 h-4 text-green-500" /> {acc}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
        )}

      </div>
    </div>
  );
}
