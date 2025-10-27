import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminContext } from '../../context/AdminContext';
import { toast } from 'react-toastify';
import './AdminLogin.css';

function AdminLogin() {
  const navigate = useNavigate();
  const { admin, adminLogin, adminLoading } = useContext(AdminContext);

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  // Redirect if already logged in
  useEffect(() => {
    if (admin) {
      navigate('/admin/dashboard');
    }
  }, [admin, navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      toast.error('Please fill in all fields');
      return;
    }

    const result = await adminLogin(formData.email, formData.password);

    if (result.success) {
      toast.success('Welcome Admin!');
      navigate('/admin/dashboard');
    } else {
      toast.error(result.error);
    }
  };

  if (adminLoading) {
    return (
      <div className="admin-loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="admin-login-page">
      <div className="admin-login-container">
        <div className="admin-login-header">
          <div className="admin-icon">🔐</div>
          <h1>Admin Portal</h1>
          <p>Sign in to manage orders and inventory</p>
        </div>

        <form onSubmit={handleSubmit} className="admin-login-form">
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="admin@bizmart.com"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" className="admin-login-btn">
            Sign In as Admin
          </button>
        </form>

        <div className="admin-login-footer">
          <button 
            className="back-to-store-btn"
            onClick={() => navigate('/')}
          >
            ← Back to Store
          </button>
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;

