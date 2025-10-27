# 🛍️ BizMart E-Commerce Platform

A full-stack microservices-based e-commerce platform built with MERN stack (MongoDB, Express.js, React, Node.js) featuring JWT authentication, role-based authorization, real-time inventory management, and event-driven email notifications.

---

## 📋 Table of Contents

- [Features](#-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Environment Variables](#-environment-variables)
- [Running the Application](#-running-the-application)
- [API Documentation](#-api-documentation)
- [Admin Portal](#-admin-portal)
- [Deployment](#-deployment)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

### Customer Features
- 👤 User registration and authentication
- 🔐 JWT-based secure authentication
- 📦 Product browsing with filters, sorting, and search
- 🛒 Shopping cart management
- 💳 Order placement with email confirmation
- 📧 Email notifications on order placement
- 📱 Order tracking
- 📜 Order history

### Admin Features
- 🔑 Separate admin authentication
- 📊 Comprehensive admin dashboard
- 📦 Product management (CRUD operations)
- 📈 Inventory management
- 🎯 Order status updates
- 👥 View all customer orders
- 📮 Real-time order statistics

### Technical Features
- 🏗️ Microservices architecture
- 🔄 Event-driven notifications (RabbitMQ)
- 🗄️ MongoDB with Mongoose ODM
- 🎨 Modern React UI with Context API
- 🔒 Role-based access control (RBAC)
- ⚡ Real-time inventory synchronization
- 📨 Email service integration (Nodemailer)

---

## 🏗️ Architecture

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
│                     React Application                            │
│                    (Port: 3000)                                  │
│                                                                   │
│  Components:                                                      │
│  ├── Auth (Login, Register)                                      │
│  ├── Products (List, Detail, Filters)                           │
│  ├── Cart Management                                             │
│  ├── Checkout & Orders                                           │
│  └── Admin Portal (Dashboard, Order Management)                  │
└──────────┬──────────────────────────────────────────────────────┘
           │
           │ HTTPS/REST API
           │
┌──────────┴──────────────────────────────────────────────────────┐
│                     API GATEWAY / NGINX                          │
│                    (Production Only)                             │
└──────────┬──────────────────────────────────────────────────────┘
           │
           ├─────────────────┬─────────────────┬──────────────────┐
           │                 │                 │                  │
           ▼                 ▼                 ▼                  ▼
┌──────────────────┐  ┌──────────────┐  ┌────────────────┐  ┌─────────────┐
│  AUTH SERVICE    │  │   PRODUCT    │  │  ORDER SERVICE │  │ NOTIFICATION│
│  (Port: 3001)    │  │   SERVICE    │  │  (Port: 3003)  │  │   SERVICE   │
│                  │  │ (Port: 3002) │  │                │  │ (Port: 3004)│
│  ┌────────────┐  │  │ ┌──────────┐ │  │ ┌────────────┐ │  │             │
│  │  Express   │  │  │ │ Express  │ │  │ │  Express   │ │  │ ┌─────────┐ │
│  │    API     │  │  │ │   API    │ │  │ │    API     │ │  │ │ Express │ │
│  └─────┬──────┘  │  │ └────┬─────┘ │  │ └─────┬──────┘ │  │ │  API    │ │
│        │         │  │      │       │  │       │        │  │ └────┬────┘ │
│        ▼         │  │      ▼       │  │       ▼        │  │      │      │
│  ┌────────────┐  │  │ ┌──────────┐ │  │ ┌────────────┐ │  │      ▼      │
│  │  MongoDB   │  │  │ │ MongoDB  │ │  │ │  MongoDB   │ │  │ ┌─────────┐ │
│  │   Users    │  │  │ │ Products │ │  │ │   Orders   │ │  │ │Nodemailer│ │
│  └────────────┘  │  │ └──────────┘ │  │ └────────────┘ │  │ │  SMTP   │ │
│                  │  │              │  │       │        │  │ └─────────┘ │
│  Features:       │  │  Features:   │  │       │        │  │             │
│  • JWT Auth      │  │  • CRUD      │  │       │        │  │  Features:  │
│  • Register      │  │  • Filters   │  │       ▼        │  │  • Email    │
│  • Login         │  │  • Search    │  │  ┌──────────┐  │  │  • Queue    │
│  • Token Verify  │  │  • Pagination│  │  │ RabbitMQ │◄─┼──┤  • Consume  │
│  • Role Check    │  │  • Inventory │  │  │  Queue   │  │  │             │
└──────────────────┘  └──────────────┘  │  └──────────┘  │  └─────────────┘
                                        │                │
                                        │  Features:     │
                                        │  • Cart Mgmt   │
                                        │  • Orders      │
                                        │  • Checkout    │
                                        │  • Publish     │
                                        └────────────────┘
```

### Service Communication

```
Customer Flow:
Frontend → Auth Service → Get JWT Token
Frontend → Product Service → Browse Products
Frontend → Order Service → Cart Operations
Frontend → Order Service → Create Order → RabbitMQ → Notification Service → Email

Admin Flow:
Frontend (Admin Portal) → Auth Service → Get Admin JWT Token
Admin Portal → Order Service → View All Orders
Admin Portal → Order Service → Update Order Status
Admin Portal → Product Service → Manage Products & Inventory
```

### Data Flow

```
1. Authentication Flow:
   User → Register/Login → Auth Service → MongoDB (Users) → JWT Token → Frontend

2. Product Browsing:
   Frontend → Product Service → MongoDB (Products) → Product List → Frontend

3. Order Creation:
   Frontend → Order Service → Verify Stock (Product Service)
                          → Create Order (MongoDB)
                          → Update Inventory (Product Service)
                          → Publish Event (RabbitMQ)
                          → Email Notification (Notification Service)

4. Admin Order Management:
   Admin Portal → Order Service → Update Status (MongoDB)
```

---

## 🛠️ Tech Stack

### Frontend
- **React** 18.x - UI library
- **React Router** 6.x - Client-side routing
- **Axios** - HTTP client
- **React Toastify** - Toast notifications
- **Context API** - State management

### Backend Services
- **Node.js** 20.x - Runtime environment
- **Express.js** 4.x - Web framework
- **MongoDB** 7.x - NoSQL database
- **Mongoose** 8.x - MongoDB ODM

### Authentication & Security
- **JWT (jsonwebtoken)** - Token-based authentication
- **bcryptjs** - Password hashing

### Messaging & Notifications
- **RabbitMQ (amqplib)** - Message queue
- **Nodemailer** - Email service
- **CloudAMQP** - Hosted RabbitMQ (Production)

### Development Tools
- **Nodemon** - Auto-restart during development
- **Concurrently** - Run multiple services
- **dotenv** - Environment variable management

---

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js**: v20.19.5 or higher
  ```bash
  node --version
  ```

- **MongoDB**: v7.0 or higher (running locally or MongoDB Atlas)
  ```bash
  mongod --version
  ```

- **npm**: v10.x or higher
  ```bash
  npm --version
  ```

- **Git**: Latest version
  ```bash
  git --version
  ```

### Optional (for Production)
- **RabbitMQ**: v3.x or CloudAMQP account
- **SMTP Account**: Gmail, SendGrid, or similar

---

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd bizMartOld
```

### 2. Install Dependencies

#### Install Root Dependencies
```bash
npm install
```

#### Install Service Dependencies
```bash
# Auth Service
cd services/auth-service
npm install
cd ../..

# Product Service
cd services/product-service
npm install
cd ../..

# Order Service
cd services/order-service
npm install
cd ../..

# Notification Service
cd services/notification-service
npm install
cd ../..

# Frontend
cd frontend
npm install
cd ..
```

**OR** Use the quick install script:
```bash
npm run install:all
```

### 3. Setup MongoDB

#### Option A: Local MongoDB
```bash
# Start MongoDB
mongod --dbpath /path/to/data/db
```

#### Option B: MongoDB Atlas (Cloud)
1. Create account at https://www.mongodb.com/cloud/atlas
2. Create a cluster
3. Get connection string
4. Use in environment variables

---

## 🔐 Environment Variables

### Auth Service (.env)

Create `services/auth-service/.env`:

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://127.0.0.1:27017/bizmart-auth
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/bizmart-auth

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=24h

# CORS Configuration
CLIENT_URL=http://localhost:3000
```

### Product Service (.env)

Create `services/product-service/.env`:

```env
# Server Configuration
PORT=3002
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://127.0.0.1:27017/bizmart-products

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# CORS Configuration
CLIENT_URL=http://localhost:3000
```

### Order Service (.env)

Create `services/order-service/.env`:

```env
# Server Configuration
PORT=3003
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://127.0.0.1:27017/bizmart-orders

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Service URLs
PRODUCT_SERVICE_URL=http://localhost:3002
AUTH_SERVICE_URL=http://localhost:3001

# RabbitMQ Configuration (CloudAMQP)
RABBITMQ_URL=amqps://username:password@host.cloudamqp.com/vhost
# OR for local RabbitMQ:
# RABBITMQ_URL=amqp://localhost

# CORS Configuration
CLIENT_URL=http://localhost:3000
```

### Notification Service (.env)

Create `services/notification-service/.env`:

```env
# Server Configuration
PORT=3004
NODE_ENV=development

# RabbitMQ Configuration
RABBITMQ_URL=amqps://username:password@host.cloudamqp.com/vhost
# OR for local RabbitMQ:
# RABBITMQ_URL=amqp://localhost

# SMTP Configuration (Gmail Example)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-specific-password

# Note: For Gmail, you need to:
# 1. Enable 2-Factor Authentication
# 2. Generate an App-Specific Password
# 3. Use the app password instead of your regular password
```

# For Postman Collection: use `BizMart_API_Collection.json`

### Frontend (.env)

Create `frontend/.env`:

```env
# API Service URLs
REACT_APP_AUTH_SERVICE_URL=http://localhost:3001
REACT_APP_PRODUCT_SERVICE_URL=http://localhost:3002
REACT_APP_ORDER_SERVICE_URL=http://localhost:3003

# App Configuration
REACT_APP_NAME=BizMart
```

---

## 🎯 Running the Application

### Development Mode

#### Option 1: Run All Services Together (Recommended)
```bash
npm run dev
```

This will start:
- Auth Service (Port 3001)
- Product Service (Port 3002)
- Order Service (Port 3003)
- Notification Service (Port 3004)
- Frontend (Port 3000)

#### Option 2: Run Services Individually

**Terminal 1 - Auth Service:**
```bash
cd services/auth-service
npm run dev
```

**Terminal 2 - Product Service:**
```bash
cd services/product-service
npm run dev
```

**Terminal 3 - Order Service:**
```bash
cd services/order-service
npm run dev
```

**Terminal 4 - Notification Service:**
```bash
cd services/notification-service
npm run dev
```

**Terminal 5 - Frontend:**
```bash
cd frontend
npm start
```

### Access the Application

- **Frontend**: http://localhost:3000
- **Admin Portal**: http://localhost:3000/admin/login
- **Auth API**: http://localhost:3001
- **Product API**: http://localhost:3002
- **Order API**: http://localhost:3003
- **Notification API**: http://localhost:3004

### Health Check

Verify all services are running:

```bash
# Auth Service
curl http://localhost:3001/health

# Product Service
curl http://localhost:3002/health

# Order Service
curl http://localhost:3003/health

# Notification Service
curl http://localhost:3004/health
```

Expected Response:
```json
{
  "status": "OK",
  "service": "service-name",
  "timestamp": "2025-10-27T00:00:00.000Z"
}
```

---

## 📚 API Documentation

### Using Postman Collection

Import the Postman collection for complete API documentation:

1. Open Postman
2. Click **Import**
3. Select `BizMart_API_Collection.postman_collection.json`
4. Collection includes:
   - 28+ API endpoints
   - Pre-configured authentication
   - Auto-save tokens on login
   - Example request/response bodies

### API Endpoints Overview

#### Auth Service (Port 3001)
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login (returns JWT)
- `GET /api/auth/verify` - Verify JWT token
- `GET /api/auth/user/:userId` - Get user by ID

#### Product Service (Port 3002)
- `GET /api/products` - Get all products (with filters, sorting, pagination)
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create product (Admin)
- `PUT /api/products/:id` - Update product (Admin)
- `PATCH /api/products/:id/inventory` - Update inventory (Admin)
- `DELETE /api/products/:id` - Delete product (Admin)

#### Order Service (Port 3003)
- `GET /api/orders/cart` - Get cart
- `POST /api/orders/cart` - Add to cart
- `PATCH /api/orders/cart` - Update cart item
- `DELETE /api/orders/cart` - Remove from cart
- `DELETE /api/orders/cart/clear` - Clear cart
- `POST /api/orders` - Create order
- `GET /api/orders/all` - Get all orders (Admin)
- `GET /api/orders/user/:userId` - Get user orders
- `GET /api/orders/:id` - Get order by ID
- `PUT /api/orders/:id/status` - Update order status (Admin)

---

## 👨‍💼 Admin Portal

### Accessing Admin Portal

1. Navigate to: http://localhost:3000/admin/login
2. Click "🔐 Admin Portal" in the main navbar

### Default Admin Credentials

```
Email: admin@bizmart.com
Password: admin123
```

### Creating Admin User

#### Option 1: Via API
```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@bizmart.com",
    "password": "admin123",
    "role": "admin"
  }'
```

#### Option 2: Via MongoDB
```javascript
db.users.updateOne(
  { email: "your-email@example.com" },
  { $set: { role: "admin" } }
)
```

### Admin Features

- 📊 **Dashboard**: Overview with order statistics
- 📦 **Order Management**: View all customer orders
- 🔄 **Status Updates**: Update order status with tracking numbers
- 📈 **Real-time Stats**: Pending, Processing, Shipped, Delivered counts
- 📧 **Notifications**: View notification status

---

## 🚢 Deployment

### Deployment Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   Cloud Provider                         │
│          (AWS / Azure / Google Cloud / Heroku)          │
│                                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │  Load Balancer / NGINX                         │    │
│  └────────────┬────────────────────────────────┬──┘    │
│               │                                │        │
│  ┌────────────▼────────┐          ┌───────────▼─────┐  │
│  │  Frontend (Static)  │          │  Backend APIs   │  │
│  │   - React Build     │          │  - Auth Service │  │
│  │   - Served via      │          │  - Product      │  │
│  │     CDN/S3          │          │  - Order        │  │
│  └─────────────────────┘          │  - Notification │  │
│                                    └─────────────────┘  │
│                                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │  MongoDB Atlas (Database)                      │    │
│  │  - Users DB                                    │    │
│  │  - Products DB                                 │    │
│  │  - Orders DB                                   │    │
│  └────────────────────────────────────────────────┘    │
│                                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │  CloudAMQP (RabbitMQ)                         │    │
│  └────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────┘
```

### Production Deployment Steps

#### 1. Prepare Environment Variables

Create production `.env` files with:
- Production MongoDB connection strings (MongoDB Atlas)
- Production RabbitMQ URL (CloudAMQP)
- Production SMTP credentials
- Strong JWT secrets
- Production domain URLs

#### 2. Build Frontend

```bash
cd frontend
npm run build
```

This creates an optimized production build in `frontend/build/`

#### 3. Deploy Backend Services

##### Option A: Heroku

**Auth Service:**
```bash
cd services/auth-service
heroku create bizmart-auth-service
git push heroku main
heroku config:set MONGODB_URI=<your-atlas-uri>
heroku config:set JWT_SECRET=<your-secret>
```

**Product Service:**
```bash
cd services/product-service
heroku create bizmart-product-service
git push heroku main
heroku config:set MONGODB_URI=<your-atlas-uri>
```

**Order Service:**
```bash
cd services/order-service
heroku create bizmart-order-service
git push heroku main
heroku config:set MONGODB_URI=<your-atlas-uri>
heroku config:set RABBITMQ_URL=<your-cloudamqp-url>
```

**Notification Service:**
```bash
cd services/notification-service
heroku create bizmart-notification-service
git push heroku main
heroku config:set RABBITMQ_URL=<your-cloudamqp-url>
heroku config:set SMTP_USER=<your-email>
heroku config:set SMTP_PASS=<your-password>
```

##### Option B: AWS EC2

1. **Create EC2 Instances** (Ubuntu Server)
2. **Install Node.js and MongoDB**
3. **Clone repository**
4. **Setup PM2** for process management
5. **Configure NGINX** as reverse proxy

**PM2 Setup:**
```bash
npm install -g pm2

# Start services
pm2 start services/auth-service/server.js --name auth-service
pm2 start services/product-service/server.js --name product-service
pm2 start services/order-service/server.js --name order-service
pm2 start services/notification-service/server.js --name notification-service

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup
```

**NGINX Configuration:**
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location /api/auth {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api/products {
        proxy_pass http://localhost:3002;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api/orders {
        proxy_pass http://localhost:3003;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location / {
        root /var/www/bizmart/build;
        try_files $uri /index.html;
    }
}
```

##### Option C: Docker Deployment

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  auth-service:
    build: ./services/auth-service
    ports:
      - "3001:3001"
    environment:
      - MONGODB_URI=${MONGODB_URI}
      - JWT_SECRET=${JWT_SECRET}
    restart: always

  product-service:
    build: ./services/product-service
    ports:
      - "3002:3002"
    environment:
      - MONGODB_URI=${MONGODB_URI}
      - JWT_SECRET=${JWT_SECRET}
    restart: always

  order-service:
    build: ./services/order-service
    ports:
      - "3003:3003"
    environment:
      - MONGODB_URI=${MONGODB_URI}
      - RABBITMQ_URL=${RABBITMQ_URL}
    restart: always

  notification-service:
    build: ./services/notification-service
    ports:
      - "3004:3004"
    environment:
      - RABBITMQ_URL=${RABBITMQ_URL}
      - SMTP_HOST=${SMTP_HOST}
      - SMTP_USER=${SMTP_USER}
      - SMTP_PASS=${SMTP_PASS}
    restart: always

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - auth-service
      - product-service
      - order-service
    restart: always
```

Deploy:
```bash
docker-compose up -d
```

#### 4. Deploy Frontend

##### Option A: Netlify
```bash
cd frontend
npm run build
# Drag and drop 'build' folder to Netlify
```

##### Option B: Vercel
```bash
cd frontend
vercel --prod
```

##### Option C: AWS S3 + CloudFront
```bash
cd frontend
npm run build
aws s3 sync build/ s3://your-bucket-name
# Configure CloudFront distribution
```

#### 5. Setup MongoDB Atlas

1. Create account at https://www.mongodb.com/cloud/atlas
2. Create cluster
3. Configure network access (whitelist IPs)
4. Create database user
5. Get connection string
6. Update `.env` files

#### 6. Setup CloudAMQP (RabbitMQ)

1. Create account at https://www.cloudamqp.com
2. Create instance (Free tier: Little Lemur)
3. Get AMQP URL
4. Update `RABBITMQ_URL` in Order and Notification services

#### 7. SSL Certificate (Production)

Using Let's Encrypt (Free):
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

---

## 🐛 Troubleshooting

### Common Issues

#### 1. MongoDB Connection Error

**Error:**
```
MongoDB Error: connect ECONNREFUSED 127.0.0.1:27017
```

**Solution:**
- Ensure MongoDB is running: `mongod --version`
- Start MongoDB: `mongod --dbpath /path/to/data`
- Check MongoDB URI in `.env` files

#### 2. RabbitMQ Connection Error

**Error:**
```
RabbitMQ connection error: ECONNREFUSED
```

**Solution:**
- Verify `RABBITMQ_URL` in `.env` files
- For CloudAMQP, ensure URL starts with `amqps://`
- Check CloudAMQP dashboard for connection limits

#### 3. Port Already in Use

**Error:**
```
Error: listen EADDRINUSE: address already in use :::3001
```

**Solution:**
```bash
# Find and kill process using the port
lsof -ti:3001 | xargs kill -9

# Or use different port in .env file
PORT=3011
```

#### 4. JWT Token Invalid

**Error:**
```
401 Unauthorized: Invalid token
```

**Solution:**
- Ensure `JWT_SECRET` is same in all services
- Check token expiration (default: 24h)
- Re-login to get fresh token

#### 5. CORS Error

**Error:**
```
Access to XMLHttpRequest blocked by CORS policy
```

**Solution:**
- Verify `CLIENT_URL` in backend `.env` files
- Check frontend is running on correct port
- Ensure all services have CORS enabled

#### 6. Email Not Sending

**Error:**
```
Error sending email: Invalid login
```

**Solution:**
- For Gmail: Enable 2FA and use App Password
- Verify SMTP credentials in `.env`
- Check SMTP host and port settings
- Test with: `telnet smtp.gmail.com 587`

### Debug Mode

Enable detailed logging:

```env
NODE_ENV=development
DEBUG=express:*
```

### Logs Location

Check service logs:
```bash
# If using PM2
pm2 logs auth-service
pm2 logs product-service
pm2 logs order-service
pm2 logs notification-service

# If using Docker
docker logs <container-name>
```

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Code Standards

- Follow existing code style
- Write meaningful commit messages
- Add comments for complex logic
- Update documentation as needed
- Test your changes thoroughly

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 📞 Support

For questions, issues, or suggestions:

- **Email**: support@bizmart.com
- **GitHub Issues**: [Create an issue](https://github.com/your-repo/issues)
- **Documentation**: See Postman Collection for API details

---

## 👥 Team

Developed by the BizMart Development Team

---

## 🙏 Acknowledgments

- Node.js and Express.js communities
- MongoDB and Mongoose teams
- React team at Facebook
- RabbitMQ and CloudAMQP
- All open-source contributors

---

## 📊 Project Statistics

- **Total Services**: 4 Backend + 1 Frontend
- **API Endpoints**: 28+
- **Tech Stack**: MERN + RabbitMQ
- **Architecture**: Microservices
- **Authentication**: JWT + RBAC
- **Database**: MongoDB (3 databases)
- **Messaging**: RabbitMQ (Event-driven)

---

**Built with ❤️ using the MERN Stack**

**Version**: 1.0.0  
**Last Updated**: October 27, 2025
