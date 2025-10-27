import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getProducts } from '../utils/api';
import { toast } from 'react-toastify';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const PRODUCT_API = process.env.REACT_APP_PRODUCT_API || 'http://localhost:3002';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [priceRange, setPriceRange] = useState({ min: 0, max: 10000 });
  const [filters, setFilters] = useState({
    category: 'all',
    search: '',
    minPrice: '',
    maxPrice: '',
    sort: '-createdAt'
  });
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0
  });
  
  const { cart, addToCart, updateQuantity, removeFromCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Load categories and price range on mount
  useEffect(() => {
    loadCategories();
    loadPriceRange();
  }, []);

  // Load products when filters change
  useEffect(() => {
    loadProducts();
  }, [filters, pagination.page]);

  const loadCategories = async () => {
    try {
      const response = await axios.get(`${PRODUCT_API}/api/products/categories`);
      setCategories(response.data);
    } catch (error) {
      // Silent failure
    }
  };

  const loadPriceRange = async () => {
    try {
      const response = await axios.get(`${PRODUCT_API}/api/products/stats`);
      setPriceRange({
        min: Math.floor(response.data.minPrice || 0),
        max: Math.ceil(response.data.maxPrice || 10000)
      });
    } catch (error) {
      // Silent failure
    }
  };

  const loadProducts = async () => {
    try {
      setLoading(true);
      const params = {
        ...filters,
        page: pagination.page,
        limit: 12
      };
      
      // Remove empty filters
      Object.keys(params).forEach(key => {
        if (params[key] === '' || params[key] === 'all') {
          delete params[key];
        }
      });

      const response = await getProducts(params);
      setProducts(response.data.products || response.data);
      
      if (response.data.pagination) {
        setPagination({
          ...pagination,
          ...response.data.pagination
        });
      }
    } catch (error) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
    setPagination({ ...pagination, page: 1 }); // Reset to page 1 on filter change
  };

  const handleClearFilters = () => {
    setFilters({
      category: 'all',
      search: '',
      minPrice: '',
      maxPrice: '',
      sort: '-createdAt'
    });
    setPagination({ ...pagination, page: 1 });
  };

  // Check if product is in cart and get its quantity
  const getCartItem = (productId) => {
    return cart.find(item => item.productId === productId);
  };

  const handleAddToCart = (product) => {
    // Check if user is logged in
    if (!user) {
      toast.info('Please login to add items to cart');
      navigate('/login');
      return;
    }

    if (product.stock > 0) {
      addToCart(product, 1);
      toast.success(`${product.name} added to cart!`);
    } else {
      toast.error('Product out of stock');
    }
  };

  const handleIncreaseQuantity = (product) => {
    // Check if user is logged in
    if (!user) {
      toast.info('Please login to manage your cart');
      navigate('/login');
      return;
    }

    const cartItem = getCartItem(product._id);
    if (cartItem) {
      if (cartItem.quantity < product.stock) {
        updateQuantity(product._id, cartItem.quantity + 1);
      } else {
        toast.error('Cannot exceed available stock');
      }
    }
  };

  const handleDecreaseQuantity = (productId) => {
    // Check if user is logged in
    if (!user) {
      toast.info('Please login to manage your cart');
      navigate('/login');
      return;
    }

    const cartItem = getCartItem(productId);
    if (cartItem) {
      if (cartItem.quantity > 1) {
        updateQuantity(productId, cartItem.quantity - 1);
      } else {
        removeFromCart(productId);
      }
    }
  };

  if (loading && products.length === 0) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '4rem 0' }}>
        <div className="loading">Loading products...</div>
      </div>
    );
  }

  return (
    <div className="container" style={{ marginTop: '2rem' }}>
      {/* Filters Section */}
      <div style={{ 
        background: 'white', 
        padding: '1.5rem', 
        borderRadius: '12px', 
        marginBottom: '2rem',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ margin: 0 }}>Filters</h3>
          <button 
            onClick={handleClearFilters}
            style={{ 
              padding: '0.5rem 1rem', 
              border: '1px solid #667eea',
              background: 'white',
              color: '#667eea',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            Clear Filters
          </button>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          {/* Search */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Search</label>
            <input
              type="text"
              placeholder="Search products..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              style={{ 
                width: '100%', 
                padding: '0.75rem', 
                borderRadius: '8px', 
                border: '1px solid #ddd',
                fontSize: '14px'
              }}
            />
          </div>

          {/* Category */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Category</label>
            <select
              value={filters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
              style={{ 
                width: '100%', 
                padding: '0.75rem', 
                borderRadius: '8px', 
                border: '1px solid #ddd',
                fontSize: '14px'
              }}
            >
              <option value="all">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Min Price */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Min Price (₹)</label>
            <input
              type="number"
              placeholder={`Min: ${priceRange.min}`}
              value={filters.minPrice}
              onChange={(e) => handleFilterChange('minPrice', e.target.value)}
              style={{ 
                width: '100%', 
                padding: '0.75rem', 
                borderRadius: '8px', 
                border: '1px solid #ddd',
                fontSize: '14px'
              }}
            />
          </div>

          {/* Max Price */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Max Price (₹)</label>
            <input
              type="number"
              placeholder={`Max: ${priceRange.max}`}
              value={filters.maxPrice}
              onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
              style={{ 
                width: '100%', 
                padding: '0.75rem', 
                borderRadius: '8px', 
                border: '1px solid #ddd',
                fontSize: '14px'
              }}
            />
          </div>

          {/* Sort */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Sort By</label>
            <select
              value={filters.sort}
              onChange={(e) => handleFilterChange('sort', e.target.value)}
              style={{ 
                width: '100%', 
                padding: '0.75rem', 
                borderRadius: '8px', 
                border: '1px solid #ddd',
                fontSize: '14px'
              }}
            >
              <option value="-createdAt">Newest First</option>
              <option value="createdAt">Oldest First</option>
              <option value="price">Price: Low to High</option>
              <option value="-price">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
              <option value="-name">Name: Z to A</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Info */}
      <div style={{ marginBottom: '1rem', color: '#666' }}>
        Showing {products.length} of {pagination.total} products
      </div>

      {/* Products Grid */}
      {products.length === 0 ? (
        <div className="empty-state">
          <h2>No products found</h2>
          <p>Try adjusting your search or filters</p>
        </div>
      ) : (
        <>
          <div className="products-grid">
            {products.map(product => {
              const cartItem = getCartItem(product._id);
              const isInCart = !!cartItem;

              return (
                <div key={product._id} className="product-card">
                  <Link to={`/products/${product._id}`}>
                    <img
                      src={product.image || 'https://via.placeholder.com/300'}
                      alt={product.name}
                      className="product-image"
                    />
                  </Link>
                  <div className="product-info">
                    <span style={{ 
                      fontSize: '0.75rem', 
                      color: '#667eea', 
                      fontWeight: '500',
                      textTransform: 'uppercase'
                    }}>
                      {product.category}
                    </span>
                    <Link to={`/products/${product._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                      <h3 className="product-name">{product.name}</h3>
                    </Link>
                    <p style={{ 
                      fontSize: '0.875rem', 
                      color: '#666', 
                      margin: '0.5rem 0',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical'
                    }}>
                      {product.description}
                    </p>
                    <div className="product-price">₹{product.price.toFixed(2)}</div>
                    <div className="product-stock" style={{ 
                      color: product.stock > 0 ? '#10b981' : '#ef4444',
                      fontSize: '0.875rem',
                      marginBottom: '0.5rem'
                    }}>
                      {product.stock > 0 ? `In Stock: ${product.stock}` : 'Out of Stock'}
                    </div>

                    {/* Cart Controls */}
                    {isInCart ? (
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '0.5rem',
                        justifyContent: 'center'
                      }}>
                        <button
                          onClick={() => handleDecreaseQuantity(product._id)}
                          style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '8px',
                            border: '1px solid #667eea',
                            background: 'white',
                            color: '#667eea',
                            fontSize: '1.25rem',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 'bold'
                          }}
                        >
                          −
                        </button>
                        <span style={{ 
                          minWidth: '60px',
                          textAlign: 'center',
                          fontSize: '1rem',
                          fontWeight: '600',
                          padding: '0.5rem',
                          background: '#f0f4ff',
                          borderRadius: '8px'
                        }}>
                          {cartItem.quantity}
                        </span>
                        <button
                          onClick={() => handleIncreaseQuantity(product)}
                          disabled={cartItem.quantity >= product.stock}
                          style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '8px',
                            border: '1px solid #667eea',
                            background: cartItem.quantity >= product.stock ? '#f5f5f5' : '#667eea',
                            color: cartItem.quantity >= product.stock ? '#999' : 'white',
                            fontSize: '1.25rem',
                            cursor: cartItem.quantity >= product.stock ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 'bold'
                          }}
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        className="btn btn-primary btn-block"
                        onClick={() => handleAddToCart(product)}
                        disabled={product.stock === 0}
                      >
                        {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div style={{ 
              display: 'flex', 
              justifyContent: 'center', 
              gap: '0.5rem', 
              marginTop: '2rem',
              alignItems: 'center'
            }}>
              <button
                onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
                disabled={pagination.page === 1}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '6px',
                  border: '1px solid #ddd',
                  background: pagination.page === 1 ? '#f5f5f5' : 'white',
                  cursor: pagination.page === 1 ? 'not-allowed' : 'pointer'
                }}
              >
                Previous
              </button>
              
              <span style={{ padding: '0 1rem', color: '#666' }}>
                Page {pagination.page} of {pagination.pages}
              </span>
              
              <button
                onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
                disabled={pagination.page === pagination.pages}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '6px',
                  border: '1px solid #ddd',
                  background: pagination.page === pagination.pages ? '#f5f5f5' : 'white',
                  cursor: pagination.page === pagination.pages ? 'not-allowed' : 'pointer'
                }}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Products;
