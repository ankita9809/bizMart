import axios from 'axios';

const AUTH_API = process.env.REACT_APP_AUTH_API || 'http://localhost:3001';
const PRODUCT_API = process.env.REACT_APP_PRODUCT_API || 'http://localhost:3002';
const ORDER_API = process.env.REACT_APP_ORDER_API || 'http://localhost:3003';

// Auth API
export const register = (data) => axios.post(`${AUTH_API}/api/auth/register`, data);
export const login = (data) => axios.post(`${AUTH_API}/api/auth/login`, data);
export const verifyToken = (token) => 
  axios.get(`${AUTH_API}/api/auth/verify`, {
    headers: { Authorization: `Bearer ${token}` }
  });

// Product API
export const getProducts = (params) => axios.get(`${PRODUCT_API}/api/products`, { params });
export const getProduct = (id) => axios.get(`${PRODUCT_API}/api/products/${id}`);
export const getCategories = () => axios.get(`${PRODUCT_API}/api/products/categories`);
export const getProductStats = () => axios.get(`${PRODUCT_API}/api/products/stats`);
export const updateProduct = (id, data) => axios.patch(`${PRODUCT_API}/api/products/${id}/inventory`, data);

// Order API
export const createOrder = (data, token) => 
  axios.post(`${ORDER_API}/api/orders`, data, {
    headers: { Authorization: `Bearer ${token}` }
  });
export const getUserOrders = (userId, token) => 
  axios.get(`${ORDER_API}/api/orders/user/${userId}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
export const getOrder = (id, token) => 
  axios.get(`${ORDER_API}/api/orders/${id}`, {
    headers: { Authorization: `Bearer ${token}` }
  });

// Cart API (Order Service)
export const getCart = (userId, token) => 
  axios.get(`${ORDER_API}/api/orders/cart/${userId}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
export const saveCart = (userId, items, token) => 
  axios.post(`${ORDER_API}/api/orders/cart/${userId}`, { items }, {
    headers: { Authorization: `Bearer ${token}` }
  });
export const updateCart = (userId, items, token) => 
  axios.patch(`${ORDER_API}/api/orders/cart/${userId}`, { items }, {
    headers: { Authorization: `Bearer ${token}` }
  });

