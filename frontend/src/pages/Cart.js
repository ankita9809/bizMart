import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Cart = () => {
  const { cart, removeFromCart, updateQuantity, getTotalPrice } = useCart();
  const { user } = useAuth();

  if (cart.length === 0) {
    return (
      <div className="container">
        <div className="empty-state">
          <h2>Your cart is empty</h2>
          <p>Start shopping to add items to your cart</p>
          <Link to="/products" className="btn btn-primary">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 style={{ marginBottom: '2rem' }}>Shopping Cart</h1>
      {cart.map(item => (
        <div key={item.productId} className="cart-item">
          <img
            src={item.image || 'https://via.placeholder.com/150'}
            alt={item.name}
            className="cart-item-image"
          />
          <div className="cart-item-details">
            <h3 className="cart-item-name">{item.name}</h3>
            <div className="cart-item-price">₹{item.price}</div>
            <div className="cart-item-quantity">
              <button
                className="quantity-btn"
                onClick={() => updateQuantity(item.productId, item.quantity - 1)}
              >
                -
              </button>
              <span>{item.quantity}</span>
              <button
                className="quantity-btn"
                onClick={() => updateQuantity(item.productId, item.quantity + 1)}
              >
                +
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => removeFromCart(item.productId)}
                style={{ marginLeft: 'auto', padding: '0.5rem 1rem' }}
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      ))}
      
      <div style={{ marginTop: '2rem', padding: '2rem', background: 'white', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
        <h2 style={{ textAlign: 'right', marginBottom: '1rem' }}>
          Total: ₹{getTotalPrice().toFixed(2)}
        </h2>
        {user ? (
          <Link to="/checkout" className="btn btn-primary btn-block">
            Proceed to Checkout
          </Link>
        ) : (
          <div>
            <p style={{ marginBottom: '1rem', textAlign: 'center', color: '#ff4757' }}>
              Please login to checkout
            </p>
            <Link to="/login" className="btn btn-primary btn-block">
              Login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;

