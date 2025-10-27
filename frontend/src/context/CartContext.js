import React, { createContext, useState, useContext, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { getCart, updateCart } from '../utils/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const { user, token } = useAuth();
  const socketRef = useRef(null);
  const isInitialLoad = useRef(true);

  // Socket connection
  useEffect(() => {
    if (!user) return;
    
    const socket = io(process.env.REACT_APP_ORDER_API || 'http://localhost:3003', {
      transports: ['websocket'],
    });
    
    socketRef.current = socket;
    socket.emit('join-user', user.id);
    socket.on('cart:updated', ({ items }) => setCart(items || []));
    
    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [user]);

  // Load cart on mount/login
  useEffect(() => {
    const loadCart = async () => {
      if (!user || !token) {
        setCart([]);
        return;
      }
      
      try {
        const response = await getCart(user.id, token);
        setCart(response.data.items || []);
      } catch (error) {
        setCart([]);
      } finally {
        isInitialLoad.current = false;
      }
    };
    
    loadCart();
  }, [user, token]);

  // Persist cart changes
  useEffect(() => {
    if (!user || !token || isInitialLoad.current) return;
    
    const saveCart = async () => {
      try {
        await updateCart(user.id, cart, token);
      } catch (error) {
        // Silent failure - cart will sync on next load
      }
    };
    
    saveCart();
  }, [cart, user, token]);

  const addToCart = (product, quantity = 1) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.productId === product._id);
      if (existingItem) {
        return prevCart.map(item =>
          item.productId === product._id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prevCart, { ...product, productId: product._id, quantity }];
    });
  };

  const removeFromCart = (productId) => {
    setCart(prevCart => prevCart.filter(item => item.productId !== productId));
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prevCart => 
      prevCart.map(item => 
        item.productId === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => setCart([]);

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getCartCount = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const value = {
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotalPrice,
    getCartCount
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
