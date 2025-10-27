const express = require('express');
const amqp = require('amqplib/callback_api');
const nodemailer = require('nodemailer');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3004;

// Middleware
app.use(express.json());

// RabbitMQ Connection
const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://localhost';

// Email transporter configuration
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// Connect to RabbitMQ and consume messages
const connectToRabbitMQ = () => {
  // CloudAMQP connection options
  const options = RABBITMQ_URL.startsWith('amqps://') ? {
    heartbeat: 60
  } : {};

  amqp.connect(RABBITMQ_URL, options, (err, conn) => {
    if (err) {
      console.error('❌ RabbitMQ connection error:', err.message);
      setTimeout(connectToRabbitMQ, 5000);
      return;
    }

    console.log('✅ Notification Service: RabbitMQ Connected');
    
    conn.createChannel((err, ch) => {
      if (err) {
        console.error('❌ Channel creation error:', err);
        return;
      }
      
      const queue = 'order-notifications';
      ch.assertQueue(queue, { durable: true });
      
      ch.consume(queue, (msg) => {
        if (msg) {
          const notification = JSON.parse(msg.content.toString());
          handleNotification(notification);
          ch.ack(msg);
        }
      }, { noAck: false });
    });

    conn.on('error', (err) => {
      console.error('❌ RabbitMQ connection error:', err.message);
    });

    conn.on('close', () => {
      console.warn('⚠️  RabbitMQ connection closed. Reconnecting...');
      setTimeout(connectToRabbitMQ, 5000);
    });
  });
};

// Initialize connection
connectToRabbitMQ();

// Handle notifications
async function handleNotification(notification) {
  try {
    switch (notification.type) {
      case 'order_created':
        await sendOrderConfirmationEmail(notification);
        break;
      case 'order_status_updated':
        await sendOrderStatusUpdateEmail(notification);
        break;
      default:
        console.warn('Unknown notification type:', notification.type);
    }
  } catch (error) {
    console.error('Error handling notification:', error.message);
  }
}

// Send order confirmation email
async function sendOrderConfirmationEmail(notification) {
  const { email, userName, orderId, totalAmount, items, shippingAddress } = notification;
  
  // Build items HTML
  const itemsHTML = items.map(item => `
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #eee;">
        <strong>${item.name}</strong><br/>
        <span style="color: #666; font-size: 14px;">Quantity: ${item.quantity}</span>
      </td>
      <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">
        ₹${(item.price * item.quantity).toFixed(2)}
      </td>
    </tr>
  `).join('');

  const mailOptions = {
    from: `BizMart <${process.env.SMTP_USER}>`,
    to: email,
    subject: `Order Confirmation #${orderId.slice(-8)} - BizMart`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #fff; padding: 30px; border: 1px solid #ddd; border-top: none; }
          .order-details { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .items-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          .total { background: #667eea; color: white; padding: 15px; text-align: right; font-size: 18px; font-weight: bold; border-radius: 8px; margin-top: 20px; }
          .shipping-address { background: #f8f9fa; padding: 15px; border-radius: 8px; margin-top: 20px; }
          .footer { text-align: center; padding: 20px; color: #777; font-size: 14px; }
          .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0;">🎉 Order Confirmed!</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Thank you for shopping with BizMart</p>
          </div>
          
          <div class="content">
            <p>Hi <strong>${userName}</strong>,</p>
            <p>Your order has been successfully placed and is being processed.</p>
            
            <div class="order-details">
              <h3 style="margin-top: 0; color: #667eea;">Order Details</h3>
              <p><strong>Order ID:</strong> #${orderId.slice(-8)}</p>
              <p><strong>Order Date:</strong> ${new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              <p><strong>Status:</strong> <span style="color: #ffa502;">Pending</span></p>
            </div>
            
            <h3>Items Ordered</h3>
            <table class="items-table">
              <thead>
                <tr style="background: #f8f9fa;">
                  <th style="padding: 10px; text-align: left; border-bottom: 2px solid #ddd;">Product</th>
                  <th style="padding: 10px; text-align: right; border-bottom: 2px solid #ddd;">Price</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHTML}
              </tbody>
            </table>
            
            <div class="total">
              Total Amount: ₹${totalAmount.toFixed(2)}
            </div>
            
            <div class="shipping-address">
              <h3 style="margin-top: 0; color: #667eea;">Shipping Address</h3>
              <p style="margin: 5px 0;"><strong>${shippingAddress.fullName}</strong></p>
              <p style="margin: 5px 0;">${shippingAddress.address}</p>
              <p style="margin: 5px 0;">${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.zipCode}</p>
              <p style="margin: 5px 0;">📞 ${shippingAddress.phone}</p>
            </div>
            
            <center>
              <a href="http://localhost:3000/orders" class="button">View Order Status</a>
            </center>
            
            <p style="margin-top: 30px; font-size: 14px; color: #666;">
              If you have any questions about your order, please contact our customer support.
            </p>
          </div>
          
          <div class="footer">
            <p>© 2025 BizMart. All rights reserved.</p>
            <p>This is an automated email. Please do not reply to this message.</p>
          </div>
        </div>
      </body>
      </html>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Order confirmation sent to: ${email}`);
  } catch (error) {
    console.error('❌ Error sending order confirmation:', error.message);
    throw error;
  }
}

// Send order status update email
async function sendOrderStatusUpdateEmail(notification) {
  const { email, userName, orderId, status, trackingNumber } = notification;
  
  const statusInfo = {
    pending: { icon: '📝', color: '#ffa502', text: 'Order Placed' },
    processing: { icon: '⚙️', color: '#667eea', text: 'Processing' },
    shipped: { icon: '🚚', color: '#0066ff', text: 'Shipped' },
    delivered: { icon: '✅', color: '#27ae60', text: 'Delivered' },
    cancelled: { icon: '❌', color: '#e74c3c', text: 'Cancelled' }
  };
  
  const currentStatus = statusInfo[status] || { icon: '📦', color: '#666', text: status };
  
  const mailOptions = {
    from: `BizMart <${process.env.SMTP_USER}>`,
    to: email,
    subject: `Order Status Update: ${currentStatus.text} - BizMart`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #fff; padding: 30px; border: 1px solid #ddd; border-top: none; }
          .status-box { background: ${currentStatus.color}; color: white; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0; font-size: 20px; }
          .tracking-info { background: #f8f9fa; padding: 15px; border-radius: 8px; margin-top: 20px; }
          .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #777; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0;">${currentStatus.icon} Order Status Updated</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">Your order has been updated</p>
          </div>
          
          <div class="content">
            <p>Hi <strong>${userName}</strong>,</p>
            <p>There's an update on your order #${orderId.slice(-8)}.</p>
            
            <div class="status-box">
              <strong>${currentStatus.icon} ${currentStatus.text}</strong>
            </div>
            
            ${trackingNumber ? `
              <div class="tracking-info">
                <h3 style="margin-top: 0; color: #667eea;">Tracking Information</h3>
                <p><strong>Tracking Number:</strong> ${trackingNumber}</p>
                <p style="font-size: 14px; color: #666;">Use this number to track your shipment</p>
              </div>
            ` : ''}
            
            <center>
              <a href="http://localhost:3000/orders" class="button">View Order Details</a>
            </center>
            
            <p style="margin-top: 30px; font-size: 14px; color: #666;">
              If you have any questions, please contact our customer support.
            </p>
          </div>
          
          <div class="footer">
            <p>© 2025 BizMart. All rights reserved.</p>
            <p>This is an automated email. Please do not reply to this message.</p>
          </div>
        </div>
      </body>
      </html>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Status update sent to: ${email}`);
  } catch (error) {
    console.error('❌ Error sending status update:', error.message);
    throw error;
  }
}

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'notification-service' });
});

app.listen(PORT, () => {
  console.log(`🚀 Notification Service running on port ${PORT}`);
});

