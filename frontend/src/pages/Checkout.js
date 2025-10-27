import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createOrder } from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Checkout = () => {
  const { cart, getTotalPrice, clearCart } = useCart();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  
  const [shippingData, setShippingData] = useState({
    fullName: '',
    email: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    phoneNumber: ''
  });

  // Pre-fill email from user account
  useEffect(() => {
    if (user && user.email) {
      setShippingData(prev => ({
        ...prev,
        email: user.email,
        fullName: user.name || ''
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    setShippingData({ ...shippingData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate phone number
    if (!shippingData.phoneNumber || shippingData.phoneNumber.length < 10) {
      toast.error('Please enter a valid phone number');
      return;
    }
    
    try {
      const orderData = {
        userId: user.id,
        customerEmail: shippingData.email, // Email for invoice/notifications
        items: cart.map(item => ({
          productId: item.productId,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          image: item.image
        })),
        totalAmount: getTotalPrice(),
        shippingAddress: {
          fullName: shippingData.fullName,
          email: shippingData.email, // Also include in shipping address
          address: shippingData.address,
          city: shippingData.city,
          state: shippingData.state,
          zipCode: shippingData.zipCode,
          phone: `+91 ${shippingData.phoneNumber}`
        }
      };

      await createOrder(orderData, token);
      toast.success('Order placed successfully!');
      clearCart();
      navigate('/orders');
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to place order';
      toast.error(errorMessage);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="container">
        <div className="empty-state">
          <h2>Your cart is empty</h2>
          <p>Add items to your cart first</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '3rem', marginTop: '2rem' }}>
        <div className="form-container">
          <h2 style={{ marginBottom: '1.5rem' }}>Shipping Information</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="fullName"
                value={shippingData.fullName}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={shippingData.email}
                onChange={handleChange}
                placeholder="your-email@example.com"
                required
              />
              <small style={{ color: '#666', fontSize: '0.85rem', display: 'block', marginTop: '0.25rem' }}>
                📧 Order confirmation and invoice will be sent to this email
              </small>
            </div>
            
            <div className="form-group">
              <label>Address</label>
              <textarea
                name="address"
                value={shippingData.address}
                onChange={handleChange}
                placeholder="House no., Street, Area"
                rows="3"
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  fontFamily: 'inherit',
                  resize: 'vertical'
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label>City</label>
                <input
                  type="text"
                  name="city"
                  value={shippingData.city}
                  onChange={handleChange}
                  placeholder="City"
                  required
                />
              </div>
              <div className="form-group">
                <label>State</label>
                <input
                  type="text"
                  name="state"
                  value={shippingData.state}
                  onChange={handleChange}
                  placeholder="State"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Zip Code</label>
              <input
                type="text"
                name="zipCode"
                value={shippingData.zipCode}
                onChange={handleChange}
                placeholder="Postal/ZIP code"
                pattern="[0-9]{6}"
                maxLength="6"
                required
              />
              <small style={{ color: '#666', fontSize: '0.85rem' }}>Enter 6-digit PIN code</small>
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <div style={{
                  padding: '0.75rem 1rem',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  backgroundColor: '#f8f9fa',
                  fontWeight: '500',
                  color: '#333'
                }}>
                  🇮🇳 +91
                </div>
                <input
                  type="tel"
                  name="phoneNumber"
                  value={shippingData.phoneNumber}
                  onChange={handleChange}
                  placeholder="10-digit mobile number"
                  pattern="[0-9]{10}"
                  maxLength="10"
                  style={{ flex: 1 }}
                  required
                />
              </div>
              <small style={{ color: '#666', fontSize: '0.85rem' }}>
                We'll contact you for delivery updates
              </small>
            </div>

            <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: '1rem' }}>
              Place Order
            </button>
          </form>
        </div>

        <div>
          <h3 style={{ marginBottom: '1rem' }}>Order Summary</h3>
          <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            {cart.map(item => (
              <div key={item.productId} style={{ marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid #eee' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>{item.name} x {item.quantity}</span>
                  <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              </div>
            ))}
            <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '2px solid #667eea' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1.2rem' }}>
                <span>Total:</span>
                <span>₹{getTotalPrice().toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
