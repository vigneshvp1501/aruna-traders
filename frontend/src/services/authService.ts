import axios from 'axios';
import type { LoginCredentials, User } from '../types/auth.types';

const API_URL = '/api/v1';

export const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true, // For HTTP-only cookies
});

// Interceptor to handle access token attachment and refresh logic
let accessToken: string | null = null;
export const getAccessToken = () => accessToken;
export const setAccessToken = (token: string | null) => { accessToken = token; };

apiClient.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

let refreshPromise: Promise<string> | null = null;

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Skip refresh logic for login/register/refresh endpoints
    const isAuthRoute = originalRequest.url?.includes('/auth/login') || 
                        originalRequest.url?.includes('/auth/register') || 
                        originalRequest.url?.includes('/auth/refresh') ||
                        originalRequest.url?.includes('/auth/google');

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthRoute) {
      originalRequest._retry = true;
      
      try {
        if (!refreshPromise) {
          refreshPromise = axios.post(`${API_URL}/auth/refresh`, {}, { withCredentials: true })
            .then(res => {
              const token = res.data.data.accessToken;
              accessToken = token;
              return token;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }
        
        const token = await refreshPromise;
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        accessToken = null;
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: async (credentials: LoginCredentials): Promise<User> => {
    const { data } = await apiClient.post('/auth/login', credentials);
    accessToken = data.data.accessToken;
    return data.data.user;
  },

  googleLogin: async (credential: string): Promise<User> => {
    const { data } = await apiClient.post('/auth/google', { credential });
    accessToken = data.data.accessToken;
    return data.data.user;
  },
  
  register: async (data: any): Promise<void> => {
    await apiClient.post('/auth/register', data);
  },
  
  logout: async (): Promise<void> => {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      console.warn('Backend logout failed, proceeding to clear local state', error);
    } finally {
      accessToken = null;
    }
  },

  me: async (): Promise<User | null> => {
    try {
      const { data } = await apiClient.get('/auth/me');
      return data.data;
    } catch {
      return null;
    }
  },

  sendOtp: async (email: string): Promise<void> => {
    await apiClient.post('/auth/otp/send', { email });
  },

  verifyOtp: async (email: string, code: string): Promise<User> => {
    const { data } = await apiClient.post('/auth/otp/verify', { email, code });
    accessToken = data.data.accessToken;
    return data.data.user;
  },

  forgotPassword: async (): Promise<void> => {
    throw new Error('Not implemented');
  }
};
