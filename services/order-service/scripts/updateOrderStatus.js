/**
 * Admin Utility Script - Update Order Status
 * 
 * This script allows administrators to update order status from the command line.
 * 
 * Usage:
 *   node scripts/updateOrderStatus.js <orderId> <newStatus> [trackingNumber]
 * 
 * Example:
 *   node scripts/updateOrderStatus.js 67890abcdef12345 processing
 *   node scripts/updateOrderStatus.js 67890abcdef12345 shipped TRK123456789
 * 
 * Valid statuses: pending, processing, shipped, delivered, cancelled
 */

const mongoose = require('mongoose');
const Order = require('../models/Order');
require('dotenv').config();

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/bizmart-orders';

const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

async function updateOrderStatus(orderId, newStatus, trackingNumber = null) {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Validate status
    if (!validStatuses.includes(newStatus)) {
      console.error(`❌ Invalid status: ${newStatus}`);
      console.log(`Valid statuses: ${validStatuses.join(', ')}`);
      process.exit(1);
    }

    // Find order
    const order = await Order.findById(orderId);
    if (!order) {
      console.error(`❌ Order not found: ${orderId}`);
      process.exit(1);
    }

    console.log(`\n📦 Current Order Status: ${order.status}`);
    console.log(`🔄 Updating to: ${newStatus}`);

    // Update order
    const update = {
      status: newStatus,
      updatedAt: new Date()
    };

    if (trackingNumber) {
      update.trackingNumber = trackingNumber;
      console.log(`🚚 Tracking Number: ${trackingNumber}`);
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      orderId,
      update,
      { new: true }
    );

    console.log(`\n✅ Order status updated successfully!`);
    console.log(`\nOrder Details:`);
    console.log(`  ID: ${updatedOrder._id}`);
    console.log(`  Status: ${updatedOrder.status}`);
    console.log(`  Payment Status: ${updatedOrder.paymentStatus}`);
    console.log(`  Total Amount: ₹${updatedOrder.totalAmount}`);
    console.log(`  Items: ${updatedOrder.items.length}`);
    if (updatedOrder.trackingNumber) {
      console.log(`  Tracking: ${updatedOrder.trackingNumber}`);
    }
    console.log(`  Updated At: ${updatedOrder.updatedAt}`);

  } catch (error) {
    console.error('❌ Error updating order:', error.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

// Main execution
const args = process.argv.slice(2);

if (args.length < 2) {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║        Admin Utility - Update Order Status                ║
╚════════════════════════════════════════════════════════════╝

Usage:
  node scripts/updateOrderStatus.js <orderId> <newStatus> [trackingNumber]

Arguments:
  orderId         - MongoDB ObjectId of the order
  newStatus       - New status for the order
  trackingNumber  - (Optional) Tracking number for shipped orders

Valid Statuses:
  • pending      - Order placed, waiting to be processed
  • processing   - Order is being prepared
  • shipped      - Order has been shipped
  • delivered    - Order delivered to customer
  • cancelled    - Order cancelled

Examples:
  node scripts/updateOrderStatus.js 67890abcdef12345 processing
  node scripts/updateOrderStatus.js 67890abcdef12345 shipped TRK123456789
  node scripts/updateOrderStatus.js 67890abcdef12345 delivered

Note: This script requires admin privileges and direct database access.
  `);
  process.exit(0);
}

const [orderId, newStatus, trackingNumber] = args;
updateOrderStatus(orderId, newStatus, trackingNumber);

