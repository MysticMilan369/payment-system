import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add user ID to all requests
api.interceptors.request.use((config) => {
  const userId = localStorage.getItem("userId");
  if (userId) {
    config.headers["x-user-id"] = userId;
  }
  return config;
});

// Auth API
export const authAPI = {
  register: (username: string, password: string, email: string) =>
    api.post("/auth/register", { username, password, email }),

  login: (username: string, password: string) =>
    api.post("/auth/login", { username, password }),

  logout: () => api.post("/auth/logout"),

  getCurrentUser: () => api.get("/auth/me"),
};

// Products API
export const productsAPI = {
  getAll: () => api.get("/products"),
  getById: (id: string) => api.get(`/products/${id}`),
};

// Cart API
export const cartAPI = {
  getCart: () => api.get("/cart"),
  addToCart: (productId: string, quantity: number) =>
    api.post("/cart/add", { productId, quantity }),
  removeFromCart: (productId: string) =>
    api.post("/cart/remove", { productId }),
  clearCart: () => api.post("/cart/clear"),
};

// Orders API
export const ordersAPI = {
  createOrder: (items: any[], fromCart: boolean) =>
    api.post("/orders", { items, fromCart }),
  getUserOrders: () => api.get("/orders"),
  getOrderById: (orderId: string) => api.get(`/orders/${orderId}`),
};

// Payment API
export const paymentAPI = {
  initiatePayment: (orderId: string, provider: string, version: number) =>
    api.post("/payment/initiate", { orderId, provider, version }),
  getPaymentById: (paymentId: string) => api.get(`/payment/${paymentId}`),
  getUserPayments: () => api.get("/payment/user/all"),
};

export default api;
