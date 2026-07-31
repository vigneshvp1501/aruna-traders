import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { MdVisibility, MdVisibilityOff } from 'react-icons/md';
import { FcGoogle } from 'react-icons/fc';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { authService } from '../services/authService';
import { useGoogleLogin } from '@react-oauth/google';

const registerSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address').toLowerCase(),
  phone: z.string().regex(/^\d{10}$/, 'Phone number must be exactly 10 digits'),
  companyName: z.string().optional(),
  gstNumber: z.string().optional().refine(val => !val || /^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}$/.test(val), 'Invalid GST Format'),
  password: z.string().min(8, 'Minimum 8 characters')
    .regex(/[A-Z]/, 'Must contain uppercase')
    .regex(/[a-z]/, 'Must contain lowercase')
    .regex(/[0-9]/, 'Must contain a number')
    .regex(/[^A-Za-z0-9]/, 'Must contain special character')
    .refine((val) => val.trim() === val, 'No leading/trailing spaces'),
  confirmPassword: z.string(),
  terms: z.boolean().refine(val => val === true, { message: 'You must accept the terms and conditions' }),
  newsletter: z.boolean().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const navigate = useNavigate();

  const { register, handleSubmit, watch, formState: { errors, isSubmitting, isValid } } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onChange',
  });

  const watchPassword = watch('password', '');

  const calculateStrength = (pass: string) => {
    let score = 0;
    if (!pass) return { label: '', color: 'bg-gray-200' };
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[a-z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    
    if (score < 3) return { label: 'Weak', color: 'bg-red-500' };
    if (score === 3 || score === 4) return { label: 'Medium', color: 'bg-yellow-500' };
    if (score === 5) return { label: 'Strong', color: 'bg-green-500' };
    return { label: 'Very Strong', color: 'bg-green-600' };
  };

  const strength = calculateStrength(watchPassword);

  const onSubmit = async (data: RegisterFormValues) => {
    try {
      await authService.register(data);
      toast.success('Account created! Email verification is temporarily unavailable. You can sign in directly.', { duration: 6000 });
      navigate('/login');
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message || 'Registration failed');
    }
  };

  const handleGoogleSuccess = async (tokenResponse: any) => {
    try {
      await authService.googleLogin(tokenResponse.access_token);
      toast.success('Account created with Google!');
      navigate('/login'); // Could navigate to dashboard instead, depending on flow
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Google Login failed');
    }
  };

  const loginWithGoogle = useGoogleLogin({
    onSuccess: handleGoogleSuccess,
    onError: () => toast.error('Google Login failed'),
  });

  return (
    <div className="w-full">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-6">
        <h2 className="text-[28px] font-medium text-gray-900 mb-2">
          Create Account
        </h2>
        
        <p className="text-gray-600 text-[14px] mb-6">
          Join Aruna Traders today.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-[13px] font-bold text-gray-900 mb-1">Full Name *</label>
              <input type="text" {...register('fullName')} className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:border-[#003B8E] focus:ring-[#003B8E] text-[14px] ${errors.fullName ? 'border-red-500' : 'border-gray-400'}`} />
              {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName.message}</p>}
            </div>

            <div>
              <label className="block text-[13px] font-bold text-gray-900 mb-1">Email Address *</label>
              <input type="email" {...register('email')} className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:border-[#003B8E] focus:ring-[#003B8E] text-[14px] ${errors.email ? 'border-red-500' : 'border-gray-400'}`} />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-[13px] font-bold text-gray-900 mb-1">Phone Number *</label>
              <input type="tel" {...register('phone')} className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:border-[#003B8E] focus:ring-[#003B8E] text-[14px] ${errors.phone ? 'border-red-500' : 'border-gray-400'}`} />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] font-bold text-gray-900 mb-1">Company (Optional)</label>
                <input type="text" {...register('companyName')} className="w-full px-3 py-2 border border-gray-400 rounded-md focus:outline-none focus:ring-1 focus:border-[#003B8E] focus:ring-[#003B8E] text-[14px]" />
              </div>
              <div>
                <label className="block text-[13px] font-bold text-gray-900 mb-1">GST Number (Optional)</label>
                <input type="text" {...register('gstNumber')} className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:border-[#003B8E] focus:ring-[#003B8E] text-[14px] ${errors.gstNumber ? 'border-red-500' : 'border-gray-400'}`} />
                {errors.gstNumber && <p className="text-red-500 text-xs mt-1">{errors.gstNumber.message}</p>}
              </div>
            </div>

            <div>
              <label className="block text-[13px] font-bold text-gray-900 mb-1">Password *</label>
              <div className="relative">
                <input type={showPassword ? "text" : "password"} {...register('password')} className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:border-[#003B8E] focus:ring-[#003B8E] text-[14px] pr-10 ${errors.password ? 'border-red-500' : 'border-gray-400'}`} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 p-1">
                  {showPassword ? <MdVisibility size={20} /> : <MdVisibilityOff size={20} />}
                </button>
              </div>
              {watchPassword && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 h-1.5 rounded-full bg-gray-200 overflow-hidden">
                    <div className={`h-full ${strength.color} transition-all duration-300`} style={{ width: strength.label === 'Weak' ? '25%' : strength.label === 'Medium' ? '50%' : strength.label === 'Strong' ? '75%' : '100%' }}></div>
                  </div>
                  <span className={`text-[11px] font-semibold ${strength.color.replace('bg-', 'text-')}`}>{strength.label}</span>
                </div>
              )}
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <div>
              <label className="block text-[13px] font-bold text-gray-900 mb-1">Confirm Password *</label>
              <div className="relative">
                <input type={showConfirmPassword ? "text" : "password"} {...register('confirmPassword')} className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-1 focus:border-[#003B8E] focus:ring-[#003B8E] text-[14px] pr-10 ${errors.confirmPassword ? 'border-red-500' : 'border-gray-400'}`} />
                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 p-1">
                  {showConfirmPassword ? <MdVisibility size={20} /> : <MdVisibilityOff size={20} />}
                </button>
              </div>
              {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>}
            </div>

            <div className="space-y-2 pt-2">
              <label className="flex items-start gap-2">
                <input type="checkbox" {...register('terms')} className="mt-1" />
                <span className="text-[13px] text-gray-700">I agree to the Terms & Conditions and Privacy Policy</span>
              </label>
              {errors.terms && <p className="text-red-500 text-xs">{errors.terms.message}</p>}
              
              <label className="flex items-start gap-2">
                <input type="checkbox" {...register('newsletter')} className="mt-1" />
                <span className="text-[13px] text-gray-700">Receive product updates and offers</span>
              </label>
            </div>

            <button type="submit" disabled={isSubmitting || !isValid} className="w-full bg-[#003B8E] hover:bg-[#002f70] text-white font-medium py-[10px] px-4 rounded-md shadow-sm transition-colors mt-4 disabled:opacity-70 disabled:cursor-not-allowed">
              {isSubmitting ? 'Creating Account...' : 'Create Account'}
            </button>

            <div className="relative flex py-4 items-center">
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
        <p className="text-[14px] text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="text-[#0053b3] hover:text-[#e6ad00] hover:underline font-medium">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
