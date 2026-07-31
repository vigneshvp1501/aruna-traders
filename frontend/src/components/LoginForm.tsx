import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { FcGoogle } from 'react-icons/fc';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { useGoogleLogin } from '@react-oauth/google';
import { MdVisibility, MdVisibilityOff } from 'react-icons/md';

const loginSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const { login, googleLogin, isLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const searchRedirect = searchParams.get('redirect');

  const navigateToDestination = () => {
    if (searchRedirect && searchRedirect !== '/login') {
      navigate(searchRedirect);
    } else {
      navigate('/');
    }
  };

  const { register, handleSubmit, formState: { errors, isValid } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
  });

  const handleGoogleSuccess = async (tokenResponse: any) => {
    try {
      await googleLogin(tokenResponse.access_token);
      toast.success('Login successful');
      navigateToDestination();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Google Login failed');
    }
  };

  const loginWithGoogle = useGoogleLogin({
    onSuccess: handleGoogleSuccess,
    onError: () => toast.error('Google Login failed'),
  });

  const onLoginSubmit = async (data: LoginFormValues) => {
    try {
      await login({ identifier: data.email, password: data.password });
      toast.success('Login successful');
      navigateToDestination();
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message || 'Invalid email or password');
    }
  };

  return (
    <div className="w-full">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-6">
        <h2 className="text-[28px] font-medium text-gray-900 mb-2">Sign In</h2>
        <p className="text-gray-600 text-[14px] mb-6">
          Sign in to your Aruna Traders account.
        </p>
        
        <form onSubmit={handleSubmit(onLoginSubmit)} className="space-y-5">
          <div>
            <label className="block text-[13px] font-bold text-gray-900 mb-1">Email Address</label>
            <input type="email" {...register('email')} className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:border-[#003B8E] focus:ring-[#003B8E] text-[14px] ${errors.email ? 'border-red-500' : 'border-gray-400'}`} placeholder="Enter your email" />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
          </div>

          <div className="relative">
            <label className="block text-[13px] font-bold text-gray-900 mb-1">Password</label>
            <input type={showPassword ? "text" : "password"} {...register('password')} className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:border-[#003B8E] focus:ring-[#003B8E] text-[14px] ${errors.password ? 'border-red-500' : 'border-gray-400'}`} placeholder="Enter your password" />
            <button
              type="button"
              className="absolute right-3 top-8 text-gray-400 hover:text-gray-600 focus:outline-none"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <MdVisibilityOff size={20} /> : <MdVisibility size={20} />}
            </button>
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
          </div>
          
          <button type="submit" disabled={isLoading || !isValid} className="w-full bg-[#003B8E] hover:bg-[#002f70] text-white font-medium py-[10px] px-4 rounded-md shadow-sm transition-colors disabled:opacity-70 disabled:cursor-not-allowed mt-2">
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
          
          <div className="text-center pt-2">
            <button type="button" onClick={() => navigate('/register')} className="text-[#0053b3] hover:text-[#e6ad00] hover:underline text-[13px] inline-block">
              Create New Account
            </button>
          </div>

          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-gray-300"></div>
            <span className="flex-shrink-0 mx-4 text-gray-400 text-sm">or</span>
            <div className="flex-grow border-t border-gray-300"></div>
          </div>

          <button type="button" onClick={() => loginWithGoogle()} className="w-full bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 font-medium py-[10px] px-4 rounded-md shadow-sm transition-colors flex items-center justify-center gap-2">
            <FcGoogle size={20} /> Continue with Google
          </button>
        </form>
      </div>

      <div className="flex flex-col items-center gap-3 w-full">
        <button onClick={() => navigate('/')} className="w-full bg-white hover:bg-gray-50 border border-gray-300 text-gray-800 font-medium py-[10px] px-4 rounded-md shadow-sm transition-colors text-[14px]">
          Continue as Guest
        </button>
        <Link to="/" className="text-[#0053b3] hover:text-[#e6ad00] hover:underline text-[13px] mt-2">
          Back to Home
        </Link>
      </div>
    </div>
  );
}
