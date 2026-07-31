import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import RegisterForm from '../components/RegisterForm';

export default function Register() {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && user) {
      navigate(user.role === 'admin' || user.role === 'super_admin' ? '/admin' : '/account');
    }
  }, [user, isLoading, navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#f5f5f5] py-12 px-4 sm:px-6 lg:px-8">
      
      {/* Brand Header */}
      <div className="flex items-center gap-3 md:gap-4 mb-6">
        <img 
          src="/assets/images/ar-logo-transparent.webp" 
          alt="Aruna Traders Logo" 
          className="w-[44px] h-[44px] md:w-[56px] md:h-[56px] object-contain" 
        />
        <h1 className="text-[24px] md:text-[32px] font-bold text-[#003B8E] tracking-tight">
          Aruna Traders
        </h1>
      </div>

      {/* Authentication Card Container */}
      <div className="w-full max-w-[420px] md:max-w-[480px]">
        <RegisterForm />
      </div>

    </div>
  );
}
