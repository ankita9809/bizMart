const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');

const isProd = process.env.NODE_ENV === 'production';

// Security headers
const securityHeaders = helmet({
  contentSecurityPolicy: false, // Disable CSP for development
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: false
});

// Rate limiting
const limiter = rateLimit({
  windowMs: isProd ? 15 * 60 * 1000 : 60 * 1000,
  max: isProd ? 100 : 2000,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.method === 'OPTIONS', // Skip rate limiting for CORS preflight
});

// Strict rate limiting for authentication routes
const authLimiter = rateLimit({
  windowMs: isProd ? 15 * 60 * 1000 : 60 * 1000,
  max: isProd ? 5 : 1000,
  message: 'Too many authentication attempts, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.method === 'OPTIONS', // Skip rate limiting for CORS preflight
});

// Data sanitization
const sanitizeData = [
  mongoSanitize(), // Prevent MongoDB injection
  xss() // Prevent XSS attacks
];

module.exports = {
  securityHeaders,
  limiter,
  authLimiter,
  sanitizeData
};

