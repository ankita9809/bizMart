const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const amqp = require('amqplib/callback_api');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3003;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bizmart-orders';
const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://localhost';

// CORS Configuration
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      process.env.CLIENT_URL
    ].filter(Boolean);
    
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(null, true); // Allow all origins in development
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json({ limit: '10mb' }));

// MongoDB Connection
mongoose.connect(MONGODB_URI)
.then(() => console.log('✅ Order Service: MongoDB Connected'))
.catch(err => {
  console.error('❌ Order Service: MongoDB Error:', err.message);
  process.exit(1);
});

// RabbitMQ Connection
let channel = null;
amqp.connect(RABBITMQ_URL, (err, conn) => {
  if (err) {
    console.warn('⚠️  RabbitMQ not available - notifications disabled');
    return;
  }
  conn.createChannel((err, ch) => {
    if (err) return;
    channel = ch;
    console.log('✅ RabbitMQ Connected');
    ch.assertQueue('order-notifications', { durable: true });
  });
});

// Routes
const orderRoutes = require('./routes/orders');
app.use('/api/orders', orderRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    service: 'order-service',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({ 
    error: err.message || 'Internal server error' 
  });
});

// Start server
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 Order Service running on port ${PORT}`);
  });
}

module.exports = { app };
