import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getProducts } from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Home = () => {
  const [featured, setFeatured] = useState([]);
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const loadFeatured = async () => {
      try {
        const res = await getProducts({ limit: 12 });
        // API returns { products: [...], totalProducts, currentPage, totalPages }
        const products = res.data.products || [];
        const shuffled = [...products].sort(() => 0.5 - Math.random());
        setFeatured(shuffled.slice(0, 6));
      } catch (err) {
        console.error('Failed to load featured products:', err);
        // silent fail on home page
      }
    };
    loadFeatured();
  }, []);
  const renderIcon = (cat) => {
    const style = { marginRight: '8px' };
    let emoji = '🛍️';
    switch (cat) {
      case 'Electronics':
        emoji = '📱';
        break;
      case 'Clothing':
        emoji = '👕';
        break;
      case 'Home':
        emoji = '🏠';
        break;
      case 'Books':
        emoji = '📚';
        break;
      case 'Accessories':
        emoji = '👜';
        break;
      case 'Beauty':
        emoji = '💄';
        break;
      default:
        emoji = '🛍️';
    }
    return <span aria-hidden="true" style={style}>{emoji}</span>;
  };

  return (
    <div className="container">
      {/* Categories row (centered, directly under header) */}
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        {['Electronics', 'Clothing', 'Home', 'Books', 'Accessories', 'Beauty'].map((cat) => (
          <Link
            key={cat}
            to={`/products?category=${encodeURIComponent(cat)}`}
            style={{
              padding: '0.6rem 1rem',
              background: 'white',
              borderRadius: '999px',
              border: '1px solid #e5e7eb',
              color: '#333',
              textDecoration: 'none',
              boxShadow: '0 2px 4px rgba(0,0,0,0.06)'
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center' }}>
              {renderIcon(cat)}
              {cat}
            </span>
          </Link>
        ))}
      </div>

      {/* Full-width hero section (edge-to-edge) */}
      <div
        style={{
          marginLeft: 'calc(50% - 50vw)',
          marginRight: 'calc(50% - 50vw)',
          width: '100vw',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          padding: '4rem 1rem'
        }}
      >
        <div style={{ maxWidth: '1100px', margin: '0 auto', color: 'white' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '2rem', alignItems: 'center' }}>
            <div style={{ justifySelf: 'start', opacity: 0.95 }} aria-hidden="true">
              <svg width="260" height="260" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 6px 20px rgba(0,0,0,0.25))' }}>
                <circle cx="9" cy="21" r="1"></circle>
                <circle cx="20" cy="21" r="1"></circle>
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
              </svg>
            </div>
            <div style={{ textAlign: 'center', justifySelf: 'center' }}>
              <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>Welcome to BizMart</h1>
              <p style={{ fontSize: '1.2rem', opacity: 0.95, marginBottom: '2rem' }}>
                Your one-stop shop for all your needs
              </p>
              <Link to="/products" className="btn btn-primary" style={{ display: 'inline-block' }}>
                Shop Now
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Products */}
      <div style={{ marginTop: '2.5rem' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '1rem' }}>Featured Products</h2>
        <div className="products-grid">
          {featured.map((product) => (
            <div key={product._id} className="product-card">
              <Link to={`/products/${product._id}`}>
                <img
                  src={product.image || 'https://via.placeholder.com/300'}
                  alt={product.name}
                  className="product-image"
                />
              </Link>
              <div className="product-info">
                <Link to={`/products/${product._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <h3 className="product-name" style={{ marginBottom: '0.25rem' }}>{product.name}</h3>
                </Link>
                <div style={{ color: '#555', fontSize: '0.95rem', marginBottom: '0.5rem' }}>{product.name}</div>


                <div className="product-price" style={{ marginBottom: '0.25rem' }}>₹{product.price}</div>
                <div style={{ color: '#27ae60', fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.5rem' }}>Free Delivery</div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#333', marginBottom: '0.75rem' }}>
                  <span style={{ background: '#ffeaa7', color: '#b4690e', borderRadius: '6px', padding: '2px 6px', fontWeight: 700 }}>★ {(product.rating ?? 3.6).toFixed(1)}</span>
                  <span style={{ color: '#777' }}>{product.reviewCount ?? 6} Reviews</span>
                </div>
                <div style={{ color: '#777', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Stock: {product.stock}</div>
                <button
                  className="btn btn-primary btn-block"
                  onClick={() => {
                    // Check if user is logged in
                    if (!user) {
                      toast.info('Please login to add items to cart');
                      navigate('/login');
                      return;
                    }

                    if (product.stock > 0) {
                      addToCart(product);
                      toast.success('Added to cart');
                    } else {
                      toast.error('Out of stock');
                    }
                  }}
                  disabled={product.stock === 0}
                >
                  {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: '4rem' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Why Choose BizMart?</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
          <div style={{ padding: '2rem', background: '#fff', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            <h3 style={{ color: '#667eea', marginBottom: '1rem' }}>Fast Delivery</h3>
            <p style={{ color: '#777' }}>Get your orders delivered quickly with our efficient shipping network.</p>
          </div>
          <div style={{ padding: '2rem', background: '#fff', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            <h3 style={{ color: '#667eea', marginBottom: '1rem' }}>Quality Products</h3>
            <p style={{ color: '#777' }}>We offer only the best quality products from trusted suppliers.</p>
          </div>
          <div style={{ padding: '2rem', background: '#fff', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            <h3 style={{ color: '#667eea', marginBottom: '1rem' }}>24/7 Support</h3>
            <p style={{ color: '#777' }}>Our customer support team is available round the clock to help you.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;

