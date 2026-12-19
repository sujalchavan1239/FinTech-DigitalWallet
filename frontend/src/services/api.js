import axios from 'axios';

const api = axios.create({
  baseURL: '',
});

// Request interceptor: attach Bearer token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const register = (data) => api.post('/api/auth/register', data);
export const login = (data) => api.post('/api/auth/login', data);

// Wallet
export const getWallet = () => api.get('/api/wallet');
export const topUp = (data) => api.post('/api/wallet/topup', data);
export const transfer = (data) => api.post('/api/wallet/transfer', data);

// Transactions
export const getHistory = () => api.get('/api/transactions');

// Payments
export const createOrder = (amount) => api.post('/api/payments/create-order', { amount });

export default api;
