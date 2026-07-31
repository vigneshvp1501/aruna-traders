import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';

interface CategoryCardProps {
  title: string;
  imageUrl?: string;
  icon?: ReactNode;
  href: string;
  buttonText?: string;
}

export default function CategoryCard({ title, imageUrl, icon, href, buttonText = "View All" }: CategoryCardProps) {
  return (
    <Link 
      to={href}
      className="group flex flex-col bg-white rounded-[16px] border border-[#2d3a54]/30 hover:border-[#003B8E] hover:shadow-md transition-all p-4 relative h-full"
    >
      <div className="relative w-full aspect-square mb-4 bg-gray-50 flex items-center justify-center overflow-hidden rounded-md border border-gray-100 text-[#003B8E]">
        {icon ? (
          icon
        ) : imageUrl ? (
          <img 
            src={imageUrl} 
            alt={title} 
            loading="lazy"
            className="max-w-[80%] max-h-[80%] object-contain group-hover:scale-105 transition-transform duration-300 mix-blend-multiply" 
          />
        ) : (
          <span className="text-5xl text-gray-300">📁</span>
        )}
      </div>
      
      <div className="flex flex-col flex-1 text-center">
        <h3 className="text-[#1a2542] text-[15px] font-bold leading-tight uppercase tracking-wide mb-4">
          {title}
        </h3>
        
        <div className="mt-auto">
          <button 
            className="w-full py-2.5 rounded-full border border-[#1a2542] text-[#1a2542] group-hover:bg-[#1a2542] group-hover:text-white bg-transparent transition-colors text-[14px] font-medium"
          >
            {buttonText}
          </button>
        </div>
      </div>
    </Link>
  );
}
