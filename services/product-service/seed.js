const mongoose = require('mongoose');
require('dotenv').config();
const Product = require('./models/Product');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bizmart-products';

const sampleProducts = [
  {
    name: 'Wireless Bluetooth Headphones',
    description: 'Premium wireless headphones with noise cancellation and 30-hour battery life.',
    price: 199.99,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    stock: 50
  },
  {
    name: 'Smart Watch Pro',
    description: 'Fitness tracking, heart rate monitoring, and 7-day battery life.',
    price: 299.99,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    stock: 30
  },
  {
    name: 'Cotton T-Shirt',
    description: 'Comfortable cotton t-shirt, 100% organic cotton, available in multiple colors.',
    price: 29.99,
    category: 'Clothing',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80',
    stock: 100
  },
  {
    name: 'Denim Jeans',
    description: 'Classic fit denim jeans, durable and stylish.',
    price: 79.99,
    category: 'Clothing',
    image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80',
    stock: 75
  },
  {
    name: 'Modern Coffee Table',
    description: 'Sleek modern coffee table with glass top and wooden legs.',
    price: 349.99,
    category: 'Home',
    image: 'https://images.pexels.com/photos/280471/pexels-photo-280471.jpeg',
    stock: 20
  },
  {
    name: 'Reading Lamp',
    description: 'Adjustable LED reading lamp with dimmer and flexible neck.',
    price: 49.99,
    category: 'Home',
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
    stock: 60
  },
  {
    name: 'Milk And Honey',
    description: 'Milk and Honey is a collection of poetry and prose by Rupi Kaur. It was published in 2014 and was a major success. It was the first book by Kaur and it was published by Andrews McMeel Publishing.',
    price: 39.99,
    category: 'Books',
    image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80',
    stock: 45
  },
  {
    name: 'React in Action',
    description: 'Learn React framework with hands-on examples and projects.',
    price: 44.99,
    category: 'Books',
    image: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=800&q=80',
    stock: 30
  },
  {
    name: 'Gaming Mouse',
    description: 'High precision gaming mouse with RGB lighting and 6 programmable buttons.',
    price: 79.99,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80',
    stock: 80
  },
  {
    name: 'Mechanical Keyboard',
    description: 'RGB mechanical keyboard with Cherry MX switches.',
    price: 129.99,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
    stock: 40
  },
  {
    name: 'Hooded Sweatshirt',
    description: 'Warm and cozy hooded sweatshirt, perfect for casual wear.',
    price: 59.99,
    category: 'Clothing',
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80',
    stock: 55
  },
  {
    name: 'Leather Jacket',
    description: 'Genuine leather jacket with quilted lining.',
    price: 299.99,
    category: 'Clothing',
    image: 'https://images.pexels.com/photos/1124468/pexels-photo-1124468.jpeg',
    stock: 25
  }
  ,
  // Beauty / Makeup
  {
    name: 'Matte Lipstick - Ruby Red',
    description: 'Long-lasting matte lipstick with intense color payoff.',
    price: 299.00,
    category: 'Beauty',
    image: 'https://images.pexels.com/photos/3060257/pexels-photo-3060257.jpeg',
    stock: 120
  },
  {
    name: 'Eyeshadow Palette - Sunset Shades',
    description: 'Highly pigmented eyeshadows in warm, blendable tones.',
    price: 899.00,
    category: 'Beauty',
    image: 'https://images.pexels.com/photos/2639947/pexels-photo-2639947.jpeg',
    stock: 60
  },
  {
    name: 'Liquid Foundation - Medium Beige',
    description: 'Lightweight full-coverage foundation with SPF 20.',
    price: 749.00,
    category: 'Beauty',
    image: 'https://images.pexels.com/photos/2732197/pexels-photo-2732197.jpeg',
    stock: 80
  },
  // Accessories
  {
    name: 'Aviator Sunglasses',
    description: 'UV400 protected polarized aviator sunglasses.',
    price: 1199.00,
    category: 'Accessories',
    image: 'https://images.pexels.com/photos/46710/pexels-photo-46710.jpeg',
    stock: 70
  },
  {
    name: 'Woman Jacket',
    description: 'Premium woman jacket with hand-rolled edges.',
    price: 999.00,
    category: 'Clothing',
    image: 'https://images.unsplash.com/photo-1539533113208-f6df8cc8b543?auto=format&fit=crop&w=800&q=80',
    stock: 90
  },
  // Bags
  {
    name: 'Leather Bag',
    description: 'Spacious leather tote with inner laptop sleeve.',
    price: 2999.00,
    category: 'Bags',
    image: 'https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&w=800&q=80',
    stock: 35
  },
  {
    name: 'Canvas Backpack',
    description: 'Durable canvas backpack with multiple compartments.',
    price: 1999.00,
    category: 'Bags',
    image: 'https://images.pexels.com/photos/1294731/pexels-photo-1294731.jpeg',
    stock: 50
  },
  // Decor Items
  {
    name: 'Ceramic Flower Vase',
    description: 'Minimalist ceramic vase for fresh or dried flowers.',
    price: 899.00,
    category: 'Home',
    image: 'https://images.pexels.com/photos/7214786/pexels-photo-7214786.jpeg',
    stock: 40
  },
  {
    name: 'Abstract Wall Art',
    description: 'Framed abstract wall art to elevate your space.',
    price: 1499.00,
    category: 'Home',
    image: 'https://images.pexels.com/photos/4969988/pexels-photo-4969988.jpeg',
    stock: 25
  },
  {
    name: 'Aromatherapy Scented Candle',
    description: 'Soy wax candle with calming lavender aroma.',
    price: 499.00,
    category: 'Home',
    image: 'https://images.pexels.com/photos/1123256/pexels-photo-1123256.jpeg',
    stock: 100
  },
  {
    name: 'Decorative Throw Pillow',
    description: 'Soft cushion cover with geometric patterns.',
    price: 599.00,
    category: 'Home',
    image: 'https://images.pexels.com/photos/34420214/pexels-photo-34420214.jpeg',
    stock: 65
  }
];

// Generate random rating (out of 5) and review counts
function generateRandomRating() {
  return Number((Math.random() * 2 + 3).toFixed(1)); // 3.0 - 5.0
}

function generateRandomReviews() {
  return Math.floor(Math.random() * 500) + 1; // 1 - 500
}

mongoose.connect(MONGODB_URI)
.then(async () => {
  console.log('Connected to MongoDB');
  
  // Clear existing products
  await Product.deleteMany({});
  console.log('Cleared existing products');
  
  // Insert sample products
  const enriched = sampleProducts.map(p => ({
    ...p,
    rating: generateRandomRating(),
    reviewCount: generateRandomReviews()
  }));
  await Product.insertMany(enriched);
  console.log('Sample products inserted successfully');
  
  process.exit(0);
})
.catch((error) => {
  console.error('Error seeding database:', error);
  process.exit(1);
});

