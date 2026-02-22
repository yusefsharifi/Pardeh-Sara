// Auth Types
export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  address?: string;
  role: 'customer' | 'admin';
  is_active: boolean;
  created_at: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone?: string;
  address?: string;
}

// Local Storage Keys
const TOKEN_KEY = 'curtain_sara_token';
const USER_KEY = 'curtain_sara_user';

// Auth Service
export const authService = {
  // Get stored token
  getToken: (): string | null => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(TOKEN_KEY);
  },

  // Get stored user
  getUser: (): User | null => {
    if (typeof window === 'undefined') return null;
    const userStr = localStorage.getItem(USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  },

  // Store auth data
  storeAuth: (data: AuthResponse) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
  },

  // Clear auth data
  clearAuth: () => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  // Check if user is logged in
  isAuthenticated: (): boolean => {
    return !!authService.getToken();
  },

  // Check if user is admin
  isAdmin: (): boolean => {
    const user = authService.getUser();
    return user?.role === 'admin';
  },

  // API calls with authentication
  apiCall: async <T>(endpoint: string, options: RequestInit = {}): Promise<T> => {
    const token = authService.getToken();
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    const response = await fetch(`/api${endpoint}`, config);

    // Read raw text once and parse JSON if possible
    const raw = await response.text();
    let data: any = null;
    try {
      data = raw ? JSON.parse(raw) : null;
    } catch (err) {
      data = raw;
    }

    if (!response.ok) {
      if (response.status === 401) {
        // Token expired or invalid
        authService.clearAuth();
        window.location.href = '/login';
      }
      const message = data && data.message ? data.message : (typeof data === 'string' ? data : 'خطا در ارتباط با سرور');
      throw new Error(message);
    }

    return data;
  },

  // Register new user
  register: async (userData: RegisterData): Promise<AuthResponse> => {
    const response = await authService.apiCall<{ data: AuthResponse }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    
    authService.storeAuth(response.data);
    return response.data;
  },

  // Login user
  login: async (credentials: LoginData): Promise<AuthResponse> => {
    const response = await authService.apiCall<{ data: AuthResponse }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    
    authService.storeAuth(response.data);
    return response.data;
  },

  // Logout user
  logout: async (): Promise<void> => {
    try {
      await authService.apiCall('/auth/logout', {
        method: 'POST',
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      authService.clearAuth();
    }
  },

  // Get user profile
  getProfile: async (): Promise<User> => {
    const response = await authService.apiCall<{ data: User }>('/auth/profile');
    return response.data;
  },

  // Update user profile
  updateProfile: async (userData: Partial<User>): Promise<User> => {
    const response = await authService.apiCall<{ data: User }>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
    
    // Update stored user data
    const currentUser = authService.getUser();
    if (currentUser) {
      authService.storeAuth({ user: response.data, token: authService.getToken()! });
    }
    
    return response.data;
  },

  // Change password
  changePassword: async (passwords: { current_password: string; new_password: string }): Promise<void> => {
    await authService.apiCall('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(passwords),
    });
  },
};

// Cart Service with Session Support
export const cartService = {
  // Generate session ID for guest users
  getSessionId: (): string => {
    if (typeof window === 'undefined') return '';
    
    let sessionId = localStorage.getItem('curtain_sara_session');
    if (!sessionId) {
      sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('curtain_sara_session', sessionId);
    }
    return sessionId;
  },

  // Get cart items
  getCart: async () => {
    const headers: Record<string, string> = {};
    
    if (!authService.isAuthenticated()) {
      headers['x-session-id'] = cartService.getSessionId();
    }

    return authService.apiCall('/cart', { headers });
  },

  // Add item to cart
  addToCart: async (productId: number, quantity: number = 1) => {
    const headers: Record<string, string> = {};
    
    if (!authService.isAuthenticated()) {
      headers['x-session-id'] = cartService.getSessionId();
    }

    return authService.apiCall('/cart', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        product_id: productId,
        quantity
      }),
    });
  },

  // Update cart item
  updateCartItem: async (itemId: number, quantity: number) => {
    return authService.apiCall(`/cart/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    });
  },

  // Remove from cart
  removeFromCart: async (itemId: number) => {
    return authService.apiCall(`/cart/${itemId}`, {
      method: 'DELETE',
    });
  },

  // Clear cart
  clearCart: async () => {
    return authService.apiCall('/cart', {
      method: 'DELETE',
    });
  },
};
