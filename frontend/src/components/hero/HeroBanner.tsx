import { Link } from 'react-router-dom';
import { MdCheckCircle } from 'react-icons/md';
import eastmanLogo from '../../assets/brands/trimmed_eastman.webp';
import addisonLogo from '../../assets/brands/trimmed_addison.webp';
import pyeLogo from '../../assets/brands/trimmed_pye.webp';
import dewaltLogo from '../../assets/brands/trimmed_dewalt.webp';
import tvsLogo from '../../assets/brands/trimmed_tvs.webp';
import unbrakoLogo from '../../assets/brands/trimmed_unbrako.webp';
import boschLogo from '../../assets/brands/trimmed_bosch.webp';

export default function HeroBanner() {
  const brands = [
    { name: 'Eastman', icon: <img src={eastmanLogo} alt="Eastman" className="w-full h-full object-contain group-hover:scale-110 transition-transform mix-blend-multiply" />, href: '/products/brand/eastman' },
    { name: 'Addison', icon: <img src={addisonLogo} alt="Addison" className="w-full h-full object-contain group-hover:scale-110 transition-transform mix-blend-multiply" />, href: '/products/brand/addison' },
    { name: 'Pye', icon: <img src={pyeLogo} alt="Pye" className="w-full h-full object-contain group-hover:scale-110 transition-transform mix-blend-multiply" />, href: '/products/brand/pye' },
    { name: 'DeWalt', icon: <img src={dewaltLogo} alt="DeWalt" className="w-full h-full object-contain group-hover:scale-110 transition-transform mix-blend-multiply" />, href: '/products/brand/dewalt' },
    { name: 'TVS', icon: <img src={tvsLogo} alt="TVS" className="w-full h-full object-contain group-hover:scale-110 transition-transform mix-blend-multiply" />, href: '/products/brand/tvs' },
    { name: 'Unbrako', icon: <img src={unbrakoLogo} alt="Unbrako" className="w-full h-full object-contain group-hover:scale-110 transition-transform mix-blend-multiply" />, href: '/products/brand/unbrako' },
    { name: 'BOSCH', icon: <img src={boschLogo} alt="BOSCH" className="w-full h-full object-contain group-hover:scale-110 transition-transform mix-blend-multiply" />, href: '/products/brand/bosch' },
  ];

  return (
    <>
      <section className="w-full bg-[#1a2542] text-white py-16 lg:py-24 relative overflow-hidden">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '32px 32px' }}></div>
        
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 relative z-10 flex flex-col items-center text-center">
          <span className="bg-[#ff9900] text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-6">
            Version 1.0 Live
          </span>
          
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-extrabold mb-6 leading-tight max-w-4xl tracking-tight">
            Industrial Tools <span className="text-[#ff9900]">Made Easy</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-300 mb-10 max-w-2xl font-light">
            Browse products online. Reserve your order. <strong className="text-white">Pay only when you collect it from our store.</strong>
          </p>

          <div className="flex flex-wrap justify-center gap-4 md:gap-8 max-w-4xl mx-auto">
            <div className="flex items-center gap-2 text-sm md:text-base font-medium bg-white/10 px-4 py-2 rounded-full backdrop-blur-sm border border-white/10">
              <MdCheckCircle className="text-[#ff9900] w-5 h-5 flex-shrink-0" />
              <span>No online payment required</span>
            </div>
            <div className="flex items-center gap-2 text-sm md:text-base font-medium bg-white/10 px-4 py-2 rounded-full backdrop-blur-sm border border-white/10">
              <MdCheckCircle className="text-[#ff9900] w-5 h-5 flex-shrink-0" />
              <span>Fast order preparation</span>
            </div>
            <div className="flex items-center gap-2 text-sm md:text-base font-medium bg-white/10 px-4 py-2 rounded-full backdrop-blur-sm border border-white/10">
              <MdCheckCircle className="text-[#ff9900] w-5 h-5 flex-shrink-0" />
              <span>Trusted industrial supplier</span>
            </div>
            <div className="flex items-center gap-2 text-sm md:text-base font-medium bg-white/10 px-4 py-2 rounded-full backdrop-blur-sm border border-white/10">
              <MdCheckCircle className="text-[#ff9900] w-5 h-5 flex-shrink-0" />
              <span>Pickup from our Chennai store</span>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full bg-[#f8f9fa] py-8 border-b border-gray-200">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8">
          <h2 className="text-2xl font-bold text-[#003B8E] mb-6 text-center md:text-left">
            Shop by Brand
          </h2>
          
          <div className="flex flex-wrap justify-center md:justify-start gap-4">
            {brands.map((brand, index) => (
              <Link 
                key={index}
                to={brand.href}
                className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow p-1 flex items-center justify-center cursor-pointer border border-gray-100 group w-[160px] h-[100px]"
              >
                {brand.icon}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
