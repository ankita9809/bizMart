  const express = require('express');
  const router = express.Router();
  const Order = require('../models/Order');
  const axios = require('axios');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { publishOrderCreated } = require('../utils/messageQueue');

const PRODUCT_SERVICE_URL = process.env.PRODUCT_SERVICE_URL || 'http://localhost:3002';

// In-memory cart storage
  const carts = new Map();

/**
 * Helper function to compare user IDs
 */
const matchUserId = (tokenUserId, requestUserId) => {
  return String(tokenUserId) === String(requestUserId);
};

// ==================== CART ROUTES ====================

/**
 * @route   GET /api/orders/cart/:userId
 * @desc    Get user's cart
 * @access  Private
 */
router.get('/cart/:userId', requireAuth, async (req, res) => {
    try {
      const { userId } = req.params;
    const tokenUserId = req.user.userId || req.user.id;
    
    // Disable caching
    res.set({
      'Cache-Control': 'no-store, no-cache, must-revalidate, private',
      'Pragma': 'no-cache',
      'Expires': '0'
    });
    
    // Authorization check
    if (!matchUserId(tokenUserId, userId) && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
      }
      
      const cart = carts.get(userId) || [];
    res.json({ items: cart });
    } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve cart' });
  }
});

/**
 * @route   PATCH /api/orders/cart/:userId
 * @desc    Update user's cart
 * @access  Private
 */
router.patch('/cart/:userId', requireAuth, async (req, res) => {
    try {
      const { userId } = req.params;
      const { items } = req.body;
    const tokenUserId = req.user.userId || req.user.id;
    
    // Disable caching
    res.set({
      'Cache-Control': 'no-store, no-cache, must-revalidate, private',
      'Pragma': 'no-cache',
      'Expires': '0'
    });
    
    // Authorization check
    if (!matchUserId(tokenUserId, userId) && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
      }
      
    // Validate items
    if (!Array.isArray(items)) {
      return res.status(400).json({ error: 'Items must be an array' });
    }
    
    carts.set(userId, items);
    res.json({ items });
        } catch (error) {
    res.status(500).json({ error: 'Failed to update cart' });
  }
});

// ==================== ORDER ROUTES ====================

/**
 * @route   POST /api/orders
 * @desc    Create new order
 * @access  Private
 */
router.post('/', requireAuth, async (req, res) => {
  try {
    const { userId, customerEmail, items, shippingAddress, totalAmount } = req.body;
    const tokenUserId = req.user.userId || req.user.id;

    // Validation
    if (!userId || !items || !shippingAddress || !customerEmail) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Authorization check
    if (!matchUserId(tokenUserId, userId)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Verify and calculate order
    let calculatedTotal = 0;
    const verifiedItems = [];

      for (const item of items) {
          const response = await axios.get(`${PRODUCT_SERVICE_URL}/api/products/${item.productId}`);
          const product = response.data;

          if (product.stock < item.quantity) {
        return res.status(400).json({ 
          error: `Insufficient stock for ${product.name}` 
        });
          }

          // Update inventory
      await axios.patch(
        `${PRODUCT_SERVICE_URL}/api/products/${item.productId}/inventory`,
        { stock: product.stock - item.quantity }
      );

          verifiedItems.push({
            productId: item.productId,
            name: product.name,
            quantity: item.quantity,
            price: product.price,
            image: product.image
          });

      calculatedTotal += product.price * item.quantity;
      }

    // Create order
    const order = new Order({
      userId,
      customerEmail,
      items: verifiedItems,
      totalAmount: totalAmount || calculatedTotal,
      shippingAddress,
      status: 'pending',
      paymentStatus: 'completed'
    });

    await order.save();
    
    // Clear cart
    carts.delete(userId);
    
    // Send order notification using email from checkout form
    try {
      // Use customer name from shipping address
      const customerName = shippingAddress.fullName || 'Customer';
      
      // Create user object for notification
      const notificationUser = {
        email: customerEmail,
        name: customerName
      };
      
      publishOrderCreated(order, notificationUser);
    } catch (error) {
      console.error('Failed to send order notification:', error.message);
    }
    
    res.status(201).json(order);
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

/**
 * @route   GET /api/orders/all
 * @desc    Get all orders (Admin only)
 * @access  Private (Admin)
 */
router.get('/all', requireAdmin, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.error('Error fetching all orders:', error);
    res.status(500).json({ error: 'Failed to retrieve orders' });
  }
});

/**
 * @route   GET /api/orders/user/:userId
 * @desc    Get user's orders
 * @access  Private
 */
router.get('/user/:userId', requireAuth, async (req, res) => {
    try {
      const { userId } = req.params;
    const tokenUserId = req.user.userId || req.user.id;
    
    // Authorization check
    if (req.user.role !== 'admin' && !matchUserId(tokenUserId, userId)) {
        return res.status(403).json({ error: 'Access denied' });
      }
      
    const orders = await Order.find({ userId }).sort({ createdAt: -1 });
    res.json(orders);
    } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve orders' });
  }
});

/**
 * @route   GET /api/orders/:id
 * @desc    Get single order
 * @access  Private
 */
router.get('/:id', requireAuth, async (req, res) => {
    try {
      const order = await Order.findById(req.params.id);
      
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }
      
    const tokenUserId = req.user.userId || req.user.id;
      
    // Authorization check
    if (req.user.role !== 'admin' && !matchUserId(tokenUserId, order.userId)) {
        return res.status(403).json({ error: 'Access denied' });
      }
      
    res.json(order);
    } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve order' });
  }
});

/**
 * @route   OPTIONS /api/orders/:id/status
 * @desc    Handle CORS preflight for status update
 * @access  Public
 */
router.options('/:id/status', (req, res) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:3000');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept, X-Requested-With');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.sendStatus(200);
});

/**
 * Update order status helper function
 */
async function updateOrderStatusHandler(req, res) {
    try {
      const { status, trackingNumber } = req.body;
    
    // Validate status field
    if (!status) {
      return res.status(400).json({ 
        error: 'Status is required',
        validStatuses: ['pending', 'processing', 'shipped', 'delivered', 'cancelled']
      });
    }
    
    // Validate status value
    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        error: `Invalid status: ${status}`,
        validStatuses: validStatuses
      });
    }

    const existingOrder = await Order.findById(req.params.id);
    if (!existingOrder) {
      return res.status(404).json({ 
        error: 'Order not found',
        orderId: req.params.id
      });
    }

    const update = { 
      status, 
      updatedAt: new Date()
    };
      
    if (trackingNumber) {
      update.trackingNumber = trackingNumber;
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id, 
      update, 
      { new: true }
    );

    // Return updated order
    res.json({
      success: true,
      message: `Order status updated to ${status}`,
      order: order
    });

  } catch (error) {
    console.error('Order status update error:', error.message);
    
    if (error.name === 'CastError') {
      return res.status(400).json({ 
        error: 'Invalid order ID format',
        orderId: req.params.id
      });
    }

    res.status(500).json({ 
      error: 'Failed to update order status',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

/**
 * @route   PUT /api/orders/:id/status
 * @desc    Update order status (Admin only) - Alternative to PATCH
 * @access  Private (Admin)
 * @body    { status: string, trackingNumber?: string }
 */
router.put('/:id/status', requireAdmin, updateOrderStatusHandler);

module.exports = router;
