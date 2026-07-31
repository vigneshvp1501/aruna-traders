import HeroBanner from '../components/hero/HeroBanner';
import CategoryCard from '../components/categories/CategoryCard';
import { FaScrewdriverWrench, FaHelmetSafety, FaRulerCombined, FaPlug, FaDroplet } from 'react-icons/fa6';
import { MdHardware } from 'react-icons/md';

export default function Home() {

  const mainCategories = [
    { id: 'power-tools', title: 'Power Tools', href: '/products/power-tools', icon: <FaScrewdriverWrench className="text-4xl text-[#1a2542] group-hover:scale-110 transition-transform" /> },
    { id: 'hand-tools', title: 'Hand Tools', href: '/products/hand-tools', icon: <MdHardware className="text-4xl text-[#1a2542] group-hover:scale-110 transition-transform" /> },
    { id: 'measuring-tools', title: 'Measuring Tools', href: '/products/measuring-tools', icon: <FaRulerCombined className="text-4xl text-[#1a2542] group-hover:scale-110 transition-transform" /> },
    { id: 'electrical', title: 'Electrical', href: '/products/electrical', icon: <FaPlug className="text-4xl text-[#1a2542] group-hover:scale-110 transition-transform" /> },
    { id: 'bolts-nuts', title: 'Nuts & Bolts', href: '/products/bolts-nuts', imageUrl: "/uploads/products/nuts-and-bolts.webp" },
    { id: 'safety-products', title: 'Safety Products', href: '/products/safety-products', icon: <FaHelmetSafety className="text-4xl text-[#1a2542] group-hover:scale-110 transition-transform" /> },
    { id: 'adhesives', title: 'Adhesives', href: '/products/adhesives', icon: <FaDroplet className="text-4xl text-[#1a2542] group-hover:scale-110 transition-transform" /> },
    { id: 'lubricants', title: 'Lubricants', href: '/products/lubricants', icon: <FaDroplet className="text-4xl text-[#1a2542] group-hover:scale-110 transition-transform" /> },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[#f5f5f5]">
      <HeroBanner />
      
      <div className="max-w-[1400px] mx-auto w-full px-4 md:px-8 py-12">
        <div className="mb-10 text-center">
          <h2 className="text-[32px] font-bold text-[#1a2542] uppercase tracking-wider">Product Categories</h2>
          <div className="w-24 h-1 bg-[#ff9900] mx-auto mt-4 rounded-full"></div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {mainCategories.map(cat => (
            <CategoryCard 
              key={cat.id}
              title={cat.title}
              href={cat.href}
              icon={cat.icon}
              imageUrl={cat.imageUrl}
              buttonText="View Category"
            />
          ))}
        </div>
      </div>
      
      <div className="pb-16"></div>
    </div>
  );
}
