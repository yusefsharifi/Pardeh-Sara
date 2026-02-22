// API Types
export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  original_price?: number;
  stock: number;
  status: 'active' | 'inactive';
  material?: string;
  description?: string;
  image_url?: string;
  colors: string[];
  created_at: string;
  updated_at?: string;
}

export interface CreateProductData {
  name: string;
  category: string;
  price: number;
  original_price?: number;
  stock?: number;
  status?: 'active' | 'inactive';
  material?: string;
  description?: string;
  image_url?: string;
  colors?: string[];
}

export interface Order {
  id: number;
  user_id: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  total_amount: number;
  discount_amount: number;
  discount_code?: string;
  payment_method: 'credit_card' | 'bank_transfer' | 'cash_on_delivery';
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  tracking_number?: string;
  notes?: string;
  items?: string;
  created_at: string;
  updated_at?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Array<{ field: string; message: string }>;
  total?: number;
}

const API_BASE_URL = '/api';

// Generic API function
const pendingRequests = new Map<string, Promise<any>>();

async function apiCall<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const cacheKey = `${endpoint}::${options.method || 'GET'}::${!isFormData && options.body ? String(options.body) : ''}`;
  const shouldCache = !isFormData;

  if (shouldCache && pendingRequests.has(cacheKey)) {
    return pendingRequests.get(cacheKey) as Promise<ApiResponse<T>>;
  }

  const promise = (async () => {
    const token = localStorage.getItem('auth_token');

    const headers: Record<string, string> = {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(options.headers as Record<string, string> | undefined),
    };

    if (!isFormData && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    let raw: string | null = null;
    try {
      raw = await response.text();
    } catch (err) {
      console.error('Failed to read response body:', err);
      throw err;
    }

    let data: any = null;
    if (raw) {
      try {
        data = JSON.parse(raw);
      } catch {
        data = raw;
      }
    }

    if (!response.ok) {
      const message = data && data.message ? data.message : (typeof data === 'string' ? data : 'خطا در ارتباط با سرور');
      throw new Error(message);
    }

    return data as ApiResponse<T>;
  })();

  if (shouldCache) {
    pendingRequests.set(cacheKey, promise);
  }

  try {
    const result = await promise;
    if (shouldCache) {
      pendingRequests.delete(cacheKey);
    }
    return result;
  } catch (error) {
    if (shouldCache) {
      pendingRequests.delete(cacheKey);
    }
    console.error('API Error:', error);
    throw error;
  }
}

// Products API
export const productsApi = {
  // Get all products
  getAll: async (params?: { category?: string; search?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.category) searchParams.append('category', params.category);
    if (params?.search) searchParams.append('search', params.search);
    
    const queryString = searchParams.toString();
    const endpoint = `/products${queryString ? `?${queryString}` : ''}`;
    
    return apiCall<Product[]>(endpoint);
  },

  // Get single product
  getById: async (id: number) => {
    return apiCall<Product>(`/products/${id}`);
  },

  // Create new product
  create: async (productData: CreateProductData) => {
    return apiCall<Product>('/products', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  },

  // Update product
  update: async (id: number, productData: Partial<CreateProductData>) => {
    return apiCall<Product>(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    });
  },

  // Delete product
  delete: async (id: number) => {
    return apiCall<void>(`/products/${id}`, {
      method: 'DELETE',
    });
  },

  // Update product status
  updateStatus: async (id: number, status: 'active' | 'inactive') => {
    return apiCall<Product>(`/products/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  // Update product stock
  updateStock: async (id: number, stock: number) => {
    return apiCall<Product>(`/products/${id}/stock`, {
      method: 'PATCH',
      body: JSON.stringify({ stock }),
    });
  },

  // Import products from Excel
  importFromExcel: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    const token = localStorage.getItem('auth_token');
    const response = await fetch(`${API_BASE_URL}/products/import`, {
      method: 'POST',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: formData,
    });

    const raw = await response.text();
    let data: any = null;
    try {
      data = raw ? JSON.parse(raw) : null;
    } catch {
      data = raw;
    }

    if (!response.ok) {
      const message = data && data.message ? data.message : (typeof data === 'string' ? data : 'خطا در وارد کردن محصولات');
      throw new Error(message);
    }

    return data as ApiResponse<{ summary: {
      totalRows: number;
      createdCount: number;
      skippedCount: number;
      errors: Array<{ row: number; message: string }>;
    }; }>;
  },
};

// Discount API
export const discountApi = {
  // Validate discount code
  validate: async (code: string, orderAmount: number) => {
    return apiCall('/discount/validate', {
      method: 'POST',
      body: JSON.stringify({
        code,
        order_amount: orderAmount
      }),
    });
  },

  // Apply discount code
  apply: async (code: string) => {
    return apiCall('/discount/apply', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  },

  // Get all discount codes (admin)
  getAll: async () => {
    return apiCall('/discount');
  },

  // Create discount code (admin)
  create: async (discountData: any) => {
    return apiCall('/discount', {
      method: 'POST',
      body: JSON.stringify(discountData),
    });
  },

  // Delete discount code (admin)
  delete: async (id: number) => {
    return apiCall(`/discount/${id}`, {
      method: 'DELETE',
    });
  },
};

// Orders API
export const ordersApi = {
  // Get user orders
  getUserOrders: async () => {
    return apiCall<Order[]>('/orders/user');
  },

  // Get single order
  getOrder: async (id: number) => {
    return apiCall<Order>(`/orders/${id}`);
  },

  // Create new order
  create: async (orderData: {
    shipping_address: string;
    payment_method: 'credit_card' | 'bank_transfer' | 'cash_on_delivery';
    discount_code?: string;
    notes?: string;
  }) => {
    return apiCall<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  },

  // Get all orders (admin)
  getAll: async () => {
    return apiCall<Order[]>('/orders');
  },

  // Update order status (admin)
  updateStatus: async (id: number, status: string) => {
    return apiCall<Order>(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },
};

// Inventory API
export interface InventoryItem {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  status: 'active' | 'inactive';
  image_url?: string;
}

export interface InventoryMovement {
  id: number;
  product_id: number;
  product_name?: string;
  delta: number;
  type: 'adjustment' | 'sale' | 'receipt' | 'return' | string;
  reason?: string;
  ref_type?: string;
  ref_id?: number;
  created_at: string;
}

export interface Supplier {
  id: number;
  name: string;
  contact_name?: string;
  phone?: string;
  email?: string;
  address?: string;
  notes?: string;
  is_active: 0 | 1 | boolean;
}

export interface ReceiptHeader {
  id: number;
  supplier_id?: number | null;
  supplier_name?: string | null;
  reference?: string | null;
  notes?: string | null;
  receipt_date: string;
  created_at: string;
}

export const inventoryApi = {
  getStock: async () => apiCall<InventoryItem[]>(`/inventory/stock`),
  getMovements: async (params?: { product_id?: number; limit?: number; offset?: number }) => {
    const sp = new URLSearchParams();
    if (params?.product_id) sp.append('product_id', String(params.product_id));
    if (params?.limit) sp.append('limit', String(params.limit));
    if (params?.offset) sp.append('offset', String(params.offset));
    const qs = sp.toString();
    return apiCall<InventoryMovement[]>(`/inventory/movements${qs ? `?${qs}` : ''}`);
  },
  adjust: async (payload: { product_id: number; delta: number; reason?: string }) => {
    return apiCall<InventoryItem>(`/inventory/adjust`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  getLowStock: async (threshold = 5) => {
    const sp = new URLSearchParams();
    sp.append('threshold', String(threshold));
    return apiCall<InventoryItem[]>(`/inventory/low-stock?${sp.toString()}`);
  },
  // Suppliers
  getSuppliers: async () => apiCall<Supplier[]>(`/inventory/suppliers`),
  createSupplier: async (payload: { name: string; contact_name?: string; phone?: string; email?: string; address?: string; notes?: string }) =>
    apiCall<Supplier>(`/inventory/suppliers`, { method: 'POST', body: JSON.stringify(payload) }),
  // Receipts
  getReceipts: async () => apiCall<ReceiptHeader[]>(`/inventory/receipts`),
  createReceipt: async (payload: { supplier_id?: number; reference?: string; notes?: string; date?: string; lines: Array<{ product_id: number; quantity: number; unit_cost?: number }> }) =>
    apiCall<ReceiptHeader>(`/inventory/receipts`, { method: 'POST', body: JSON.stringify(payload) }),
};

// Content API
export const contentApi = {
  // Site Settings
  getSiteSettings: async () => {
    return apiCall('/content/site-settings');
  },

  saveSiteSettings: async (settings: any) => {
    return apiCall('/content/site-settings', {
      method: 'POST',
      body: JSON.stringify(settings),
    });
  },

  // Pages
  getPages: async () => {
    return apiCall('/content/pages');
  },

  createPage: async (page: any) => {
    return apiCall('/content/pages', {
      method: 'POST',
      body: JSON.stringify(page),
    });
  },

  updatePage: async (id: number, page: any) => {
    return apiCall(`/content/pages/${id}`, {
      method: 'PUT',
      body: JSON.stringify(page),
    });
  },

  deletePage: async (id: number) => {
    return apiCall(`/content/pages/${id}`, {
      method: 'DELETE',
    });
  },

  // FAQs
  getFAQs: async () => {
    return apiCall('/content/faqs');
  },

  createFAQ: async (faq: any) => {
    return apiCall('/content/faqs', {
      method: 'POST',
      body: JSON.stringify(faq),
    });
  },

  updateFAQ: async (id: number, faq: any) => {
    return apiCall(`/content/faqs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(faq),
    });
  },

  deleteFAQ: async (id: number) => {
    return apiCall(`/content/faqs/${id}`, {
      method: 'DELETE',
    });
  },

  // Homepage Content
  getHomepageContent: async () => {
    return apiCall('/content/homepage-content');
  },

  createHomepageContent: async (content: any) => {
    return apiCall('/content/homepage-content', {
      method: 'POST',
      body: JSON.stringify(content),
    });
  },

  updateHomepageContent: async (id: number, content: any) => {
    return apiCall(`/content/homepage-content/${id}`, {
      method: 'PUT',
      body: JSON.stringify(content),
    });
  },

  // Menus
  getMenus: async () => {
    return apiCall('/content/menus');
  },

  createMenu: async (menu: any) => {
    return apiCall('/content/menus', {
      method: 'POST',
      body: JSON.stringify(menu),
    });
  },

  updateMenu: async (id: number, menu: any) => {
    return apiCall(`/content/menus/${id}`, {
      method: 'PUT',
      body: JSON.stringify(menu),
    });
  },

  deleteMenu: async (id: number) => {
    return apiCall(`/content/menus/${id}`, {
      method: 'DELETE',
    });
  },

  // Messages
  getMessages: async () => {
    return apiCall('/content/messages');
  },

  createMessage: async (message: any) => {
    return apiCall('/content/messages', {
      method: 'POST',
      body: JSON.stringify(message),
    });
  },

  updateMessage: async (id: number, message: any) => {
    return apiCall(`/content/messages/${id}`, {
      method: 'PUT',
      body: JSON.stringify(message),
    });
  },

  // Email Templates
  getEmailTemplates: async () => {
    return apiCall('/content/email-templates');
  },

  createEmailTemplate: async (template: any) => {
    return apiCall('/content/email-templates', {
      method: 'POST',
      body: JSON.stringify(template),
    });
  },

  updateEmailTemplate: async (id: number, template: any) => {
    return apiCall(`/content/email-templates/${id}`, {
      method: 'PUT',
      body: JSON.stringify(template),
    });
  },
};

// Helper function to handle API errors
export const handleApiError = (error: any): string => {
  if (error?.errors && Array.isArray(error.errors)) {
    return error.errors.map((e: any) => e.message).join('، ');
  }
  return error?.message || 'خطا در ارتباط با سرور';
};
