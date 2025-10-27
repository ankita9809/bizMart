const { body, param, validationResult } = require('express-validator');

// Validation middleware
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }
  return res.status(400).json({ 
    error: 'Validation failed', 
    details: errors.array() 
  });
};

// Order creation validation
const validateOrder = [
  body('items')
    .isArray({ min: 1 }).withMessage('Order must contain at least one item'),
  
  body('items.*.productId')
    .matches(/^[0-9a-fA-F]{24}$/).withMessage('Invalid product ID'),
  
  body('items.*.quantity')
    .isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  
  body('shippingAddress.street')
    .trim()
    .notEmpty().withMessage('Street address is required')
    .isLength({ max: 200 }).withMessage('Street address too long'),
  
  body('shippingAddress.city')
    .trim()
    .notEmpty().withMessage('City is required')
    .isLength({ max: 100 }).withMessage('City name too long'),
  
  body('shippingAddress.state')
    .trim()
    .notEmpty().withMessage('State is required')
    .isLength({ max: 100 }).withMessage('State name too long'),
  
  body('shippingAddress.zipCode')
    .trim()
    .notEmpty().withMessage('Zip code is required')
    .matches(/^[0-9]{5,10}$/).withMessage('Invalid zip code format'),
  
  body('shippingAddress.country')
    .trim()
    .notEmpty().withMessage('Country is required')
    .isLength({ max: 100 }).withMessage('Country name too long'),
  
  validate
];

// Order status update validation
const validateOrderStatus = [
  body('status')
    .isIn(['pending', 'processing', 'shipped', 'delivered', 'cancelled'])
    .withMessage('Invalid order status'),
  
  validate
];

// Cart validation
const validateCart = [
  body('items')
    .isArray().withMessage('Items must be an array'),
  
  body('items.*.productId')
    .matches(/^[0-9a-fA-F]{24}$/).withMessage('Invalid product ID'),
  
  body('items.*.quantity')
    .isInt({ min: 1, max: 100 }).withMessage('Quantity must be between 1 and 100'),
  
  validate
];

// MongoDB ObjectId validation
const validateOrderId = [
  param('id')
    .matches(/^[0-9a-fA-F]{24}$/).withMessage('Invalid order ID'),
  
  validate
];

const validateUserId = [
  param('userId')
    .matches(/^[0-9a-fA-F]{24}$/).withMessage('Invalid user ID'),
  
  validate
];

module.exports = {
  validateOrder,
  validateOrderStatus,
  validateOrderId,
  validateUserId,
  validateCart
};

