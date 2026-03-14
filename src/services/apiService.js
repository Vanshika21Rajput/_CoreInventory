/**
 * @module apiService
 * @description Centralized fetch wrapper for communicating with the Spring Boot backend.
 * Automatically attaches the JWT token to requests if available.
 */

const API_BASE_URL = 'https://inventory-production-9e37.up.railway.app/api';

/**
 * Helper to perform fetch requests with auth headers and error handling.
 */
async function fetchApi(endpoint, options = {}) {
  const token = localStorage.getItem('jwt_token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    // For 204 No Content
    if (response.status === 204) {
      return null;
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const errorMessage = data?.error || data?.message || `API Error: ${response.status}`;
      throw new Error(errorMessage);
    }

    return data;
  } catch (error) {
    console.error(`API Request failed for ${endpoint}:`, error);
    throw error;
  }
}

// ================= AUTH =================
export const authApi = {
  login: (credentials) => fetchApi('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  signup: (userData) => fetchApi('/auth/signup', { method: 'POST', body: JSON.stringify(userData) }),
  forgotPassword: (email) => fetchApi('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (req) => fetchApi('/auth/reset-password', { method: 'POST', body: JSON.stringify(req) }),
  getProfile: () => fetchApi('/profile'),
  updateProfile: (profile) => fetchApi('/profile', { method: 'PUT', body: JSON.stringify(profile) })
};

// ================= INVENTORY =================
export const inventoryApi = {
  // Dashboard
  getDashboardStats: () => fetchApi('/dashboard/stats'),
  getStockAlerts: () => fetchApi('/dashboard/alerts'),

  // Warehouses
  getWarehouses: () => fetchApi('/warehouses'),
  getWarehouse: (id) => fetchApi(`/warehouses/${id}`),
  createWarehouse: (data) => fetchApi('/warehouses', { method: 'POST', body: JSON.stringify(data) }),
  updateWarehouse: (id, data) => fetchApi(`/warehouses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteWarehouse: (id) => fetchApi(`/warehouses/${id}`, { method: 'DELETE' }),

  // Locations
  getLocations: () => fetchApi('/locations'),
  getLocationsByWarehouse: (whId) => fetchApi(`/locations/warehouse/${whId}`),
  createLocation: (whId, data) => fetchApi(`/locations/warehouse/${whId}`, { method: 'POST', body: JSON.stringify(data) }),
  updateLocation: (id, data) => fetchApi(`/locations/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteLocation: (id) => fetchApi(`/locations/${id}`, { method: 'DELETE' }),

  // Categories
  getCategories: () => fetchApi('/categories'),
  createCategory: (data) => fetchApi('/categories', { method: 'POST', body: JSON.stringify(data) }),

  // Products
  getProducts: () => fetchApi('/products'),
  getProduct: (id) => fetchApi(`/products/${id}`),
  createProduct: (data) => fetchApi('/products', { method: 'POST', body: JSON.stringify(data) }),
  updateProduct: (id, data) => fetchApi(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProduct: (id) => fetchApi(`/products/${id}`, { method: 'DELETE' }),

  // Receipts
  getReceipts: () => fetchApi('/receipts'),
  getReceipt: (id) => fetchApi(`/receipts/${id}`),
  createReceipt: (data) => fetchApi('/receipts', { method: 'POST', body: JSON.stringify(data) }),
  updateReceipt: (id, data) => fetchApi(`/receipts/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  validateReceipt: (id) => fetchApi(`/receipts/${id}/validate`, { method: 'POST' }),
  cancelReceipt: (id) => fetchApi(`/receipts/${id}/cancel`, { method: 'POST' }),

  // Deliveries
  getDeliveries: () => fetchApi('/deliveries'),
  getDelivery: (id) => fetchApi(`/deliveries/${id}`),
  createDelivery: (data) => fetchApi('/deliveries', { method: 'POST', body: JSON.stringify(data) }),
  updateDelivery: (id, data) => fetchApi(`/deliveries/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  validateDelivery: (id) => fetchApi(`/deliveries/${id}/validate`, { method: 'POST' }),
  cancelDelivery: (id) => fetchApi(`/deliveries/${id}/cancel`, { method: 'POST' }),

  // Transfers
  getTransfers: () => fetchApi('/transfers'),
  getTransfer: (id) => fetchApi(`/transfers/${id}`),
  createTransfer: (data) => fetchApi('/transfers', { method: 'POST', body: JSON.stringify(data) }),
  validateTransfer: (id) => fetchApi(`/transfers/${id}/validate`, { method: 'POST' }),
  cancelTransfer: (id) => fetchApi(`/transfers/${id}/cancel`, { method: 'POST' }),

  // Adjustments
  getAdjustments: () => fetchApi('/adjustments'),
  createAdjustment: (data) => fetchApi('/adjustments', { method: 'POST', body: JSON.stringify(data) }),

  // Move History
  getMoveHistory: () => fetchApi('/move-history'),
};
