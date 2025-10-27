import React, { useState, useEffect, useContext, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminContext } from '../../context/AdminContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import './AdminDashboard.css';

function AdminDashboard() {
  const navigate = useNavigate();
  const { admin, adminLogout, adminLoading } = useContext(AdminContext);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusUpdate, setStatusUpdate] = useState({
    orderId: null,
    status: '',
    trackingNumber: ''
  });

  const ORDER_SERVICE_URL = process.env.REACT_APP_ORDER_SERVICE_URL || 'http://localhost:3003';

  useEffect(() => {
    if (!adminLoading && !admin) {
      navigate('/admin/login');
    }
  }, [admin, adminLoading, navigate]);

  const fetchAllOrders = useCallback(async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await axios.get(`${ORDER_SERVICE_URL}/api/orders/all`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(res.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    } catch (error) {
      toast.error('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  }, [ORDER_SERVICE_URL]);

  useEffect(() => {
    if (admin) {
      fetchAllOrders();
    }
  }, [admin, fetchAllOrders]);

  const handleStatusUpdate = async (orderId) => {
    if (!statusUpdate.status) {
      toast.error('Please select a status');
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      const payload = {
        status: statusUpdate.status
      };

      if (statusUpdate.trackingNumber) {
        payload.trackingNumber = statusUpdate.trackingNumber;
      }

      await axios.put(
        `${ORDER_SERVICE_URL}/api/orders/${orderId}/status`,
        payload,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      toast.success(`Order status updated to ${statusUpdate.status}`);
      setStatusUpdate({ orderId: null, status: '', trackingNumber: '' });
      setSelectedOrder(null);
      fetchAllOrders();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update order');
    }
  };

  const handleLogout = () => {
    adminLogout();
    toast.info('Logged out successfully');
    navigate('/admin/login');
  };

  const getStatusBadgeClass = (status) => {
    const statusClasses = {
      pending: 'status-pending',
      processing: 'status-processing',
      shipped: 'status-shipped',
      delivered: 'status-delivered',
      cancelled: 'status-cancelled'
    };
    return statusClasses[status] || 'status-pending';
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: '⏳',
      processing: '⚙️',
      shipped: '🚚',
      delivered: '✅',
      cancelled: '❌'
    };
    return icons[status] || '⏳';
  };

  if (adminLoading || loading) {
    return (
      <div className="admin-loading">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  if (!admin) {
    return null;
  }

  return (
    <div className="admin-dashboard">
      {/* Header */}
      <header className="admin-header">
        <div className="admin-header-content">
          <div className="admin-logo">
            <h1>🛍️ BizMart Admin</h1>
          </div>
          <div className="admin-user-info">
            <span className="admin-name">👤 {admin.name}</span>
            <button className="admin-logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="admin-main-content">
        <div className="admin-stats">
          <div className="stat-card">
            <div className="stat-icon">📦</div>
            <div className="stat-info">
              <h3>{orders.length}</h3>
              <p>Total Orders</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⏳</div>
            <div className="stat-info">
              <h3>{orders.filter(o => o.status === 'pending').length}</h3>
              <p>Pending</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⚙️</div>
            <div className="stat-info">
              <h3>{orders.filter(o => o.status === 'processing').length}</h3>
              <p>Processing</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🚚</div>
            <div className="stat-info">
              <h3>{orders.filter(o => o.status === 'shipped').length}</h3>
              <p>Shipped</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-info">
              <h3>{orders.filter(o => o.status === 'delivered').length}</h3>
              <p>Delivered</p>
            </div>
          </div>
        </div>

        {/* Orders Table */}
        <div className="orders-section">
          <h2>All Orders</h2>
          {orders.length === 0 ? (
            <div className="no-orders">
              <p>📦 No orders yet</p>
            </div>
          ) : (
            <div className="orders-table-container">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Email</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(order => (
                    <React.Fragment key={order._id}>
                      <tr>
                        <td className="order-id">#{order._id.slice(-8)}</td>
                        <td>{order.shippingAddress.fullName}</td>
                        <td>{order.customerEmail}</td>
                        <td>{order.items.length}</td>
                        <td className="order-total">₹{order.totalAmount.toFixed(2)}</td>
                        <td>
                          <span className={`status-badge ${getStatusBadgeClass(order.status)}`}>
                            {getStatusIcon(order.status)} {order.status}
                          </span>
                        </td>
                        <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                        <td>
                          <button
                            className="btn-view"
                            onClick={() => setSelectedOrder(selectedOrder === order._id ? null : order._id)}
                          >
                            {selectedOrder === order._id ? 'Hide' : 'View'}
                          </button>
                        </td>
                      </tr>
                      {selectedOrder === order._id && (
                        <tr className="order-details-row">
                          <td colSpan="8">
                            <div className="order-details">
                              <div className="order-details-grid">
                                {/* Items */}
                                <div className="order-detail-section">
                                  <h4>📦 Order Items</h4>
                                  <div className="order-items-list">
                                    {order.items.map((item, index) => (
                                      <div key={index} className="order-item">
                                        <img src={item.image} alt={item.name} />
                                        <div className="item-info">
                                          <p className="item-name">{item.name}</p>
                                          <p className="item-details">
                                            Qty: {item.quantity} × ₹{item.price}
                                          </p>
                                        </div>
                                        <div className="item-total">
                                          ₹{(item.quantity * item.price).toFixed(2)}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                {/* Shipping Address */}
                                <div className="order-detail-section">
                                  <h4>📍 Shipping Address</h4>
                                  <div className="address-info">
                                    <p><strong>{order.shippingAddress.fullName}</strong></p>
                                    <p>{order.shippingAddress.address}</p>
                                    <p>{order.shippingAddress.city}, {order.shippingAddress.state}</p>
                                    <p>{order.shippingAddress.zipCode}</p>
                                    <p>📞 {order.shippingAddress.phone}</p>
                                    <p>📧 {order.shippingAddress.email}</p>
                                  </div>
                                </div>

                                {/* Status Update */}
                                <div className="order-detail-section">
                                  <h4>🔄 Update Order Status</h4>
                                  <div className="status-update-form">
                                    <select
                                      value={statusUpdate.orderId === order._id ? statusUpdate.status : order.status}
                                      onChange={(e) => setStatusUpdate({
                                        ...statusUpdate,
                                        orderId: order._id,
                                        status: e.target.value
                                      })}
                                      className="status-select"
                                    >
                                      <option value="pending">⏳ Pending</option>
                                      <option value="processing">⚙️ Processing</option>
                                      <option value="shipped">🚚 Shipped</option>
                                      <option value="delivered">✅ Delivered</option>
                                      <option value="cancelled">❌ Cancelled</option>
                                    </select>

                                    {statusUpdate.orderId === order._id && statusUpdate.status === 'shipped' && (
                                      <input
                                        type="text"
                                        placeholder="Tracking Number (optional)"
                                        value={statusUpdate.trackingNumber}
                                        onChange={(e) => setStatusUpdate({
                                          ...statusUpdate,
                                          trackingNumber: e.target.value
                                        })}
                                        className="tracking-input"
                                      />
                                    )}

                                    <button
                                      className="btn-update-status"
                                      onClick={() => handleStatusUpdate(order._id)}
                                      disabled={statusUpdate.orderId === order._id && statusUpdate.status === order.status}
                                    >
                                      Update Status
                                    </button>
                                  </div>

                                  {order.trackingNumber && (
                                    <div className="tracking-info">
                                      <p><strong>Tracking #:</strong> {order.trackingNumber}</p>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;

