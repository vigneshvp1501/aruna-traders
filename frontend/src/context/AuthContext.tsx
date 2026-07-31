import { createContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { User, LoginCredentials } from '../types/auth.types';
import { authService, setAccessToken } from '../services/authService';
import axios from 'axios';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<User>;
  googleLogin: (credential: string) => Promise<User>;
  sendOtp: (email: string) => Promise<void>;
  verifyOtp: (email: string, code: string) => Promise<User>;
  logout: () => Promise<boolean>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [logoutResolver, setLogoutResolver] = useState<((value: boolean) => void) | null>(null);

let initAuthPromise: Promise<User | null> | null = null;

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (!initAuthPromise) {
          initAuthPromise = (async () => {
            const { data } = await axios.post('/api/v1/auth/refresh', {}, { withCredentials: true });
            setAccessToken(data.data.accessToken);
            return await authService.me();
          })();
        }
        
        const userData = await initAuthPromise;
        if (!userData) {
          console.error("authService.me() returned null");
        }
        setUser(userData);
      } catch (error: any) {
        console.error("initAuth error:", error.response?.data || error.message);
        setUser(null);
      } finally {
        setIsLoading(false);
        initAuthPromise = null;
      }
    };
    initAuth();
  }, []);

  const login = async (credentials: LoginCredentials): Promise<User> => {
    setIsLoading(true);
    try {
      const userData = await authService.login(credentials);
      setUser(userData);
      return userData;
    } finally {
      setIsLoading(false);
    }
  };

  const googleLogin = async (credential: string): Promise<User> => {
    setIsLoading(true);
    try {
      const userData = await authService.googleLogin(credential);
      setUser(userData);
      return userData;
    } finally {
      setIsLoading(false);
    }
  };

  const sendOtp = async (email: string): Promise<void> => {
    await authService.sendOtp(email);
  };

  const verifyOtp = async (email: string, code: string): Promise<User> => {
    setIsLoading(true);
    try {
      const userData = await authService.verifyOtp(email, code);
      setUser(userData);
      return userData;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<boolean> => {
    return new Promise((resolve) => {
      setLogoutResolver(() => resolve);
      setShowLogoutModal(true);
    });
  };

  const confirmLogout = async () => {
    setShowLogoutModal(false);
    setIsLoading(true);
    try {
      await authService.logout();
      setUser(null);
      if (logoutResolver) logoutResolver(true);
    } catch (e) {
      setUser(null);
      if (logoutResolver) logoutResolver(true);
    } finally {
      setIsLoading(false);
      setLogoutResolver(null);
    }
  };

  const cancelLogout = () => {
    setShowLogoutModal(false);
    if (logoutResolver) logoutResolver(false);
    setLogoutResolver(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, googleLogin, sendOtp, verifyOtp, logout }}>
      {children}
      
      {showLogoutModal && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 backdrop-blur-sm transition-opacity">
          <div className="bg-white rounded-xl shadow-xl w-[90%] max-w-[400px] p-6 transform transition-all scale-100 opacity-100">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Sign Out</h3>
            <p className="text-gray-600 text-[14px] mb-6">Are you sure you want to sign out of your account?</p>
            <div className="flex gap-3 justify-end">
              <button 
                onClick={cancelLogout} 
                className="px-4 py-2 rounded-lg font-medium text-[14px] text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={confirmLogout} 
                className="px-4 py-2 rounded-lg font-medium text-[14px] text-white bg-red-600 hover:bg-red-700 transition-colors shadow-sm"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
};
