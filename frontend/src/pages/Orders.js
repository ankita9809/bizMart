import React, { useState, useEffect } from 'react';
import { getUserOrders } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Orders = () => {
  const { user, token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrders, setExpandedOrders] = useState(new Set());

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const response = await getUserOrders(user.id, token);
      setOrders(response.data);
    } catch (error) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const toggleOrderExpansion = (orderId) => {
    const newExpanded = new Set(expandedOrders);
    if (newExpanded.has(orderId)) {
      newExpanded.delete(orderId);
    } else {
      newExpanded.add(orderId);
    }
    setExpandedOrders(newExpanded);
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#ffa502',
      processing: '#667eea',
      shipped: '#0066ff',
      delivered: '#27ae60',
      cancelled: '#e74c3c'
    };
    return colors[status] || '#777';
  };

  const getPaymentStatusColor = (paymentStatus) => {
    const colors = {
      pending: '#ffa502',
      completed: '#27ae60',
      failed: '#e74c3c'
    };
    return colors[paymentStatus] || '#777';
  };

  const capitalize = (str) => {
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  // Order tracking stages
  const getOrderStages = (status) => {
    const stages = [
      { key: 'pending', label: 'Order Placed', icon: '📝' },
      { key: 'processing', label: 'Processing', icon: '⚙️' },
      { key: 'shipped', label: 'Shipped', icon: '🚚' },
      { key: 'delivered', label: 'Delivered', icon: '✅' }
    ];

    const statusOrder = ['pending', 'processing', 'shipped', 'delivered'];
    const currentIndex = statusOrder.indexOf(status);
    
    if (status === 'cancelled') {
      return stages.map((stage, idx) => ({
        ...stage,
        completed: false,
        active: false,
        cancelled: true
      }));
    }

    return stages.map((stage, idx) => ({
      ...stage,
      completed: idx < currentIndex,
      active: idx === currentIndex,
      cancelled: false
    }));
  };

  const OrderTracker = ({ status }) => {
    const stages = getOrderStages(status);
    const isCancelled = status === 'cancelled';

    if (isCancelled) {
      return (
        <div style={{ 
          padding: '1.5rem', 
          background: '#fee', 
          borderRadius: '8px', 
          textAlign: 'center',
          border: '2px solid #e74c3c'
        }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>❌</div>
          <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#e74c3c' }}>
            Order Cancelled
          </div>
        </div>
      );
    }

    return (
      <div style={{ padding: '1.5rem', background: '#f8f9fa', borderRadius: '8px' }}>
        <h4 style={{ marginBottom: '1.5rem', color: '#333' }}>Order Tracking</h4>
        <div style={{ display: 'flex', alignItems: 'flex-start', position: 'relative' }}>
          {stages.map((stage, index) => (
            <div key={stage.key} style={{ flex: 1, position: 'relative', zIndex: 1 }}>
              {/* Connecting line */}
              {index < stages.length - 1 && (
                <div style={{
                  position: 'absolute',
                  top: '20px',
                  left: '50%',
                  width: '100%',
                  height: '3px',
                  background: stage.completed ? '#27ae60' : '#ddd',
                  zIndex: 0
                }} />
              )}
              
              {/* Stage circle */}
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center',
                position: 'relative'
              }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: stage.active ? '#667eea' : stage.completed ? '#27ae60' : '#ddd',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.2rem',
                  border: stage.active ? '3px solid #667eea' : '3px solid transparent',
                  boxShadow: stage.active ? '0 0 0 4px rgba(102, 126, 234, 0.2)' : 'none',
                  transition: 'all 0.3s ease',
                  marginBottom: '0.5rem',
                  position: 'relative',
                  zIndex: 2,
                  background: stage.active ? 'white' : stage.completed ? '#27ae60' : '#ddd'
                }}>
                  <span>{stage.icon}</span>
                </div>
                <div style={{
                  fontSize: '0.85rem',
                  fontWeight: stage.active ? 'bold' : 'normal',
                  color: stage.active ? '#667eea' : stage.completed ? '#27ae60' : '#999',
                  textAlign: 'center',
                  maxWidth: '100px'
                }}>
                  {stage.label}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (loading) {
    return <div className="loading">Loading orders...</div>;
  }

  if (orders.length === 0) {
    return (
      <div className="container">
        <div className="empty-state">
          <h2>No orders yet</h2>
          <p>Start shopping to see your orders here</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 style={{ marginBottom: '2rem' }}>My Orders</h1>
      {orders.map(order => {
        const isExpanded = expandedOrders.has(order._id);
        
        return (
          <div 
            key={order._id} 
            style={{ 
              background: 'white', 
              borderRadius: '12px', 
              marginBottom: '1.5rem', 
              boxShadow: isExpanded ? '0 6px 20px rgba(0,0,0,0.15)' : '0 4px 6px rgba(0,0,0,0.1)',
              transition: 'all 0.3s ease',
              overflow: 'hidden'
            }}
          >
            {/* Order Header - Always Visible (Clickable) */}
            <div 
              onClick={() => toggleOrderExpansion(order._id)}
              style={{ 
                padding: '1.5rem 2rem', 
                cursor: 'pointer',
                background: isExpanded ? '#f8f9fa' : 'white',
                borderBottom: isExpanded ? '1px solid #e5e7eb' : 'none',
                transition: 'background 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                    <h3 style={{ margin: 0 }}>Order #{order._id.slice(-8)}</h3>
                    <span style={{ 
                      padding: '0.4rem 1rem', 
                      borderRadius: '20px', 
                      color: 'white',
                      backgroundColor: getStatusColor(order.status),
                      fontSize: '0.85rem',
                      fontWeight: 'bold'
                    }}>
                      {capitalize(order.status)}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '2rem', color: '#777', fontSize: '0.9rem' }}>
                    <span>📅 {new Date(order.createdAt).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'short', 
                      day: 'numeric' 
                    })}</span>
                    <span>📦 {order.items.length} item(s)</span>
                  </div>
            </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
            <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#667eea', marginBottom: '0.25rem' }}>
                ₹{order.totalAmount.toFixed(2)}
              </div>
                <span style={{ 
                  padding: '0.3rem 0.8rem', 
                  borderRadius: '15px', 
                  color: 'white',
                  backgroundColor: getPaymentStatusColor(order.paymentStatus),
                  fontSize: '0.75rem',
                      fontWeight: '500'
                }}>
                  Payment: {capitalize(order.paymentStatus)}
                </span>
              </div>
                  
                  <div style={{ 
                    fontSize: '1.5rem', 
                    transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.3s ease'
                  }}>
                    ▼
                  </div>
                </div>
              </div>
            </div>

            {/* Expandable Order Details */}
            {isExpanded && (
              <div style={{ 
                padding: '2rem',
                animation: 'slideDown 0.3s ease'
              }}>
                {/* Order Tracking */}
                <OrderTracker status={order.status} />

                {/* Order Items */}
                <div style={{ marginTop: '2rem' }}>
                  <h4 style={{ marginBottom: '1rem', color: '#333' }}>Order Items</h4>
                  <div style={{ background: '#f8f9fa', borderRadius: '8px', padding: '1rem' }}>
                    {order.items.map((item, index) => (
                      <div 
                        key={index} 
                        style={{ 
                          display: 'flex', 
                          gap: '1rem',
                          padding: '1rem',
                          background: 'white',
                          borderRadius: '8px',
                          marginBottom: index < order.items.length - 1 ? '1rem' : '0',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                        }}
                      >
                        {/* Product Image */}
                        <div style={{ 
                          width: '80px', 
                          height: '80px', 
                          flexShrink: 0,
                          borderRadius: '8px',
                          overflow: 'hidden',
                          background: '#f0f0f0'
                        }}>
                          <img 
                            src={item.image || 'https://via.placeholder.com/80'} 
                            alt={item.name}
                            style={{ 
                              width: '100%', 
                              height: '100%', 
                              objectFit: 'cover' 
                            }}
                          />
          </div>
          
                        {/* Product Details */}
                        <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <h4 style={{ margin: '0 0 0.25rem 0', color: '#333' }}>{item.name}</h4>
                            <div style={{ color: '#777', fontSize: '0.9rem' }}>
                              Quantity: {item.quantity}
                            </div>
                            <div style={{ color: '#667eea', fontSize: '0.9rem', marginTop: '0.25rem' }}>
                              ₹{item.price} each
                            </div>
                          </div>
                          <div style={{ 
                            fontSize: '1.2rem', 
                            fontWeight: 'bold', 
                            color: '#333',
                            textAlign: 'right'
                          }}>
                            ₹{(item.price * item.quantity).toFixed(2)}
                          </div>
                        </div>
              </div>
            ))}
          </div>
        </div>

                {/* Shipping Address */}
                {order.shippingAddress && (
                  <div style={{ marginTop: '2rem' }}>
                    <h4 style={{ marginBottom: '1rem', color: '#333' }}>Shipping Address</h4>
                    <div style={{ 
                      background: '#f8f9fa', 
                      borderRadius: '8px', 
                      padding: '1.5rem',
                      lineHeight: '1.8'
                    }}>
                      <div style={{ color: '#333' }}>
                        <strong>{order.shippingAddress.fullName}</strong>
                      </div>
                      <div style={{ color: '#666' }}>{order.shippingAddress.address}</div>
                      <div style={{ color: '#666' }}>
                        {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
                      </div>
                      <div style={{ color: '#666', marginTop: '0.5rem' }}>
                        📞 {order.shippingAddress.phone}
                      </div>
                    </div>
                  </div>
                )}

                {/* Order Summary */}
                <div style={{ 
                  marginTop: '2rem', 
                  padding: '1.5rem', 
                  background: '#f8f9fa', 
                  borderRadius: '8px',
                  borderLeft: '4px solid #667eea'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ color: '#666' }}>Subtotal:</span>
                    <span style={{ fontWeight: 'bold' }}>₹{order.totalAmount.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ color: '#666' }}>Shipping:</span>
                    <span style={{ color: '#27ae60', fontWeight: 'bold' }}>FREE</span>
                  </div>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    paddingTop: '1rem',
                    borderTop: '2px solid #ddd',
                    marginTop: '0.5rem'
                  }}>
                    <span style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>Total:</span>
                    <span style={{ fontSize: '1.3rem', fontWeight: 'bold', color: '#667eea' }}>
                      ₹{order.totalAmount.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default Orders;

