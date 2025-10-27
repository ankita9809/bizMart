/**
 * RabbitMQ Message Queue Utility
 * Publishes events to notification service
 */

const amqp = require('amqplib/callback_api');
const path = require('path');

// Load .env from order-service root directory
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://localhost';
const QUEUE_NAME = 'order-notifications';

let channel = null;
let connection = null;

/**
 * Initialize RabbitMQ connection
 */
function initialize() {
  if (!RABBITMQ_URL) {
    console.error('❌ RABBITMQ_URL not configured');
    return;
  }

  const options = RABBITMQ_URL.startsWith('amqps://') ? { heartbeat: 60 } : {};
  
  amqp.connect(RABBITMQ_URL, options, (err, conn) => {
    if (err) {
      console.error('❌ RabbitMQ connection error:', err.message);
      setTimeout(initialize, 5000);
      return;
    }

    connection = conn;
    console.log('✅ RabbitMQ connection established');
    
    conn.createChannel((err, ch) => {
      if (err) {
        console.error('❌ Channel creation error:', err);
        return;
      }

      channel = ch;
      ch.assertQueue(QUEUE_NAME, { durable: true });
      console.log('✅ RabbitMQ connected - Order notifications enabled');
    });

    conn.on('error', (err) => {
      console.error('❌ RabbitMQ connection error:', err.message);
    });

    conn.on('close', () => {
      console.warn('⚠️  RabbitMQ connection closed. Reconnecting...');
      setTimeout(initialize, 5000);
    });
  });
}

/**
 * Publish message to queue
 * @param {Object} message - Message object to publish
 */
function publishMessage(message) {
  if (!channel) {
    console.warn('⚠️  RabbitMQ channel not available. Message not sent:', message.type);
    return false;
  }

  try {
    const messageBuffer = Buffer.from(JSON.stringify(message));
    channel.sendToQueue(QUEUE_NAME, messageBuffer, { persistent: true });
    return true;
  } catch (error) {
    console.error('❌ Error publishing message:', error.message);
    return false;
  }
}

/**
 * Publish order created event
 * @param {Object} order - Order object
 * @param {Object} user - User object
 */
function publishOrderCreated(order, user) {
  const message = {
    type: 'order_created',
    email: user.email,
    userName: user.name,
    orderId: order._id.toString(),
    totalAmount: order.totalAmount,
    items: order.items.map(item => ({
      name: item.name,
      quantity: item.quantity,
      price: item.price
    })),
    shippingAddress: order.shippingAddress,
    timestamp: new Date().toISOString()
  };

  return publishMessage(message);
}

/**
 * Publish order status update event
 * @param {Object} order - Order object
 * @param {Object} user - User object
 * @param {String} newStatus - New order status
 * @param {String} trackingNumber - Optional tracking number
 */
function publishOrderStatusUpdated(order, user, newStatus, trackingNumber = null) {
  const message = {
    type: 'order_status_updated',
    email: user.email,
    userName: user.name,
    orderId: order._id.toString(),
    status: newStatus,
    trackingNumber: trackingNumber,
    timestamp: new Date().toISOString()
  };

  return publishMessage(message);
}

/**
 * Close connection gracefully
 */
function close() {
  if (channel) {
    channel.close();
  }
  if (connection) {
    connection.close();
  }
}

// Initialize on module load
initialize();

// Handle process termination
process.on('SIGINT', () => {
  close();
  process.exit(0);
});

module.exports = {
  publishOrderCreated,
  publishOrderStatusUpdated,
  publishMessage,
  initialize,
  close
};

