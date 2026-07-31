export interface User {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  company_name?: string;
  gst_number?: string;
  role: 'user' | 'admin' | string;
  status?: string;
}

export interface LoginCredentials {
  identifier: string;
  password?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
}
