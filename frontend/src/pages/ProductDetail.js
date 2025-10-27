import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProduct } from '../utils/api';
import { toast } from 'react-toastify';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const { cart, addToCart, updateQuantity: updateCartQuantity } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    try {
      const response = await getProduct(id);
      setProduct(response.data);
    } catch (error) {
      toast.error('Failed to load product');
    } finally {
      setLoading(false);
    }
  };

  // Check if product is in cart
  const cartItem = cart.find(item => item.productId === id);
  const isInCart = !!cartItem;

  const handleAddToCart = () => {
    // Check if user is logged in
    if (!user) {
      toast.info('Please login to add items to cart');
      navigate('/login');
      return;
    }

    if (product.stock > 0) {
      if (isInCart) {
        // Update quantity if already in cart
        const newQuantity = cartItem.quantity + quantity;
        if (newQuantity <= product.stock) {
          updateCartQuantity(id, newQuantity);
          toast.success(`Cart updated! Total: ${newQuantity} items`);
          setQuantity(1); // Reset quantity selector
        } else {
          toast.error(`Cannot exceed available stock (${product.stock})`);
        }
      } else {
        // Add new item to cart
        addToCart(product, quantity);
        toast.success(`Added to cart!`);
        setQuantity(1); // Reset quantity selector
      }
    } else {
      toast.error('Product out of stock');
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '4rem 0' }}>
        <div className="loading">Loading product...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '4rem 0' }}>
        <div className="error">Product not found</div>
        <button className="btn btn-primary" onClick={() => navigate('/products')} style={{ marginTop: '1rem' }}>
          Back to Products
        </button>
      </div>
    );
  }

  return (
    <div className="container" style={{ marginTop: '2rem' }}>
      {/* Breadcrumb */}
      <div style={{ marginBottom: '1.5rem', color: '#666', fontSize: '0.9rem' }}>
        <span onClick={() => navigate('/products')} style={{ cursor: 'pointer', color: '#667eea' }}>
          Products
        </span>
        {' / '}
        <span>{product.category}</span>
        {' / '}
        <span>{product.name}</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem' }}>
        {/* Product Image */}
        <div>
          <img
            src={product.image || 'https://via.placeholder.com/500'}
            alt={product.name}
            style={{ 
              width: '100%', 
              borderRadius: '12px',
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
            }}
          />
        </div>

        {/* Product Info */}
        <div>
          <span style={{ 
            fontSize: '0.85rem', 
            color: '#667eea', 
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
            {product.category}
          </span>
          <h1 style={{ margin: '0.5rem 0 1rem 0', fontSize: '2rem' }}>{product.name}</h1>
          
          <div style={{ 
            fontSize: '2.5rem', 
            color: '#667eea', 
            fontWeight: 'bold', 
            marginBottom: '1.5rem' 
          }}>
            ₹{product.price.toFixed(2)}
          </div>
          
          <div style={{ 
            padding: '1rem', 
            background: '#f8f9fa', 
            borderRadius: '8px', 
            marginBottom: '1.5rem',
            borderLeft: '4px solid #667eea'
          }}>
            <p style={{ margin: 0, lineHeight: '1.6' }}>{product.description}</p>
          </div>

          {/* Stock Status */}
          <div style={{ 
            marginBottom: '1.5rem',
            padding: '0.75rem',
            background: product.stock > 0 ? '#f0fdf4' : '#fef2f2',
            border: `1px solid ${product.stock > 0 ? '#86efac' : '#fca5a5'}`,
            borderRadius: '8px',
            color: product.stock > 0 ? '#16a34a' : '#dc2626',
            fontWeight: '500'
          }}>
            {product.stock > 0 
              ? `✓ In Stock: ${product.stock} available` 
              : '✗ Out of Stock'}
          </div>

          {/* Cart Status - Show if already in cart */}
          {isInCart && (
            <div style={{
              padding: '1rem',
              background: '#e0e7ff',
              borderRadius: '8px',
              marginBottom: '1.5rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span style={{ fontWeight: '600', color: '#667eea' }}>
                Already in cart: {cartItem.quantity} items
              </span>
              <button
                onClick={() => navigate('/cart')}
                style={{
                  padding: '0.5rem 1rem',
                  background: '#667eea',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.9rem'
                }}
              >
                View Cart
              </button>
            </div>
          )}

          {/* Quantity Selector */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '0.75rem', 
              fontWeight: '600',
              fontSize: '1rem'
            }}>
              Quantity:
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '8px',
                  border: '2px solid #667eea',
                  background: 'white',
                  color: '#667eea',
                  fontSize: '1.5rem',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                −
              </button>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Math.min(product.stock, parseInt(e.target.value) || 1)))}
                style={{ 
                  width: '100px', 
                  padding: '0.75rem', 
                  textAlign: 'center', 
                  border: '2px solid #ddd', 
                  borderRadius: '8px',
                  fontSize: '1.1rem',
                  fontWeight: '600'
                }}
                min="1"
                max={product.stock}
              />
              <button
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                disabled={quantity >= product.stock}
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '8px',
                  border: '2px solid #667eea',
                  background: quantity >= product.stock ? '#f5f5f5' : '#667eea',
                  color: quantity >= product.stock ? '#999' : 'white',
                  fontSize: '1.5rem',
                  cursor: quantity >= product.stock ? 'not-allowed' : 'pointer',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                +
              </button>
            </div>
            {quantity === product.stock && product.stock > 0 && (
              <p style={{ color: '#f59e0b', fontSize: '0.85rem', marginTop: '0.5rem', marginBottom: 0 }}>
                Maximum quantity reached
              </p>
            )}
          </div>

          {/* Add to Cart Button */}
          <button
            className="btn btn-primary btn-block"
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            style={{ 
              padding: '1rem', 
              fontSize: '1.1rem', 
              fontWeight: '600',
              marginBottom: '1rem'
            }}
          >
            {product.stock > 0 
              ? (isInCart ? `Add ${quantity} More to Cart` : `Add ${quantity} to Cart`)
              : 'Out of Stock'}
          </button>

          {/* Additional Actions */}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => navigate('/products')}
              style={{
                flex: 1,
                padding: '0.75rem',
                border: '1px solid #ddd',
                background: 'white',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '0.95rem'
              }}
            >
              ← Continue Shopping
            </button>
            {isInCart && (
              <button
                onClick={() => navigate('/cart')}
                style={{
                  flex: 1,
                  padding: '0.75rem',
                  border: '1px solid #667eea',
                  background: 'white',
                  color: '#667eea',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '0.95rem',
                  fontWeight: '500'
                }}
              >
                Go to Cart →
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Product Features Section */}
      <div style={{ 
        marginTop: '3rem', 
        padding: '2rem',
        background: 'white',
        borderRadius: '12px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ marginBottom: '1.5rem' }}>Product Features</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'start', gap: '1rem' }}>
            <span style={{ fontSize: '1.5rem' }}>🚚</span>
            <div>
              <h4 style={{ margin: '0 0 0.5rem 0' }}>Free Delivery</h4>
              <p style={{ margin: 0, color: '#666', fontSize: '0.9rem' }}>On orders above ₹500</p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'start', gap: '1rem' }}>
            <span style={{ fontSize: '1.5rem' }}>🔒</span>
            <div>
              <h4 style={{ margin: '0 0 0.5rem 0' }}>Secure Payment</h4>
              <p style={{ margin: 0, color: '#666', fontSize: '0.9rem' }}>100% secure transactions</p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'start', gap: '1rem' }}>
            <span style={{ fontSize: '1.5rem' }}>↩️</span>
            <div>
              <h4 style={{ margin: '0 0 0.5rem 0' }}>Easy Returns</h4>
              <p style={{ margin: 0, color: '#666', fontSize: '0.9rem' }}>7 days return policy</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
