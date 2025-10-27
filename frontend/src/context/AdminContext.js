import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AdminContext = createContext();

export const AdminProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [adminLoading, setAdminLoading] = useState(true);

  const API_URL = process.env.REACT_APP_AUTH_SERVICE_URL || 'http://localhost:3001';

  // Check if admin is logged in on mount
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      verifyAdminToken(token);
    } else {
      setAdminLoading(false);
    }
  }, []);

  const verifyAdminToken = async (token) => {
    try {
      const res = await axios.get(`${API_URL}/api/auth/verify`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Check if user is admin
      if (res.data.role === 'admin') {
        setAdmin(res.data);
      } else {
        localStorage.removeItem('adminToken');
      }
    } catch (error) {
      console.error('Admin token verification failed:', error);
      localStorage.removeItem('adminToken');
    } finally {
      setAdminLoading(false);
    }
  };

  const adminLogin = async (email, password) => {
    try {
      const res = await axios.post(`${API_URL}/api/auth/login`, {
        email,
        password
      });

      const { token, user } = res.data;

      // Check if user is admin
      if (user.role !== 'admin') {
        throw new Error('Access denied. Admin privileges required.');
      }

      localStorage.setItem('adminToken', token);
      setAdmin(user);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || error.message || 'Login failed'
      };
    }
  };

  const adminLogout = () => {
    localStorage.removeItem('adminToken');
    setAdmin(null);
  };

  return (
    <AdminContext.Provider
      value={{
        admin,
        adminLoading,
        adminLogin,
        adminLogout
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

