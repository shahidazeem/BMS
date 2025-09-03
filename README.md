# 🍰 Sweet Delights Bakery - E-Commerce Platform

A complete, production-ready bakery e-commerce platform built with React (frontend) and Node.js (backend). Features include product browsing, favorites management, shopping cart, order processing, admin dashboard with analytics, and secure authentication with JWT cookies.

## 🌟 Features

### Customer Features
- **Product Browsing**: Browse by categories (Cakes, Pastries, Breads, Cookies) with search and filtering
- **Product Details**: Detailed product pages with image galleries and descriptions
- **Favorites System**: Heart-toggle favorites with optimistic updates and backend sync
- **Shopping Cart**: Persistent cart with localStorage, quantity management, and price calculations
- **Secure Checkout**: Protected checkout flow with order validation and stock checking
- **Order Tracking**: View order history and track order status
- **User Authentication**: Register/login with JWT stored in HttpOnly cookies

### Admin Features
- **Dashboard**: Sales overview, recent orders, low stock alerts with Chart.js analytics
- **Category Management**: Full CRUD operations for product categories
- **Product Management**: Create/edit products with image upload (up to 5 images per product)
- **Order Management**: View all orders and update status (Pending → Processing → Shipped → Delivered)
- **Sales Reports**: Interactive charts showing revenue trends and top-selling products
- **Role-based Access**: Protected admin routes with role verification

### Technical Features
- **Security**: JWT in HttpOnly cookies, bcrypt password hashing, rate limiting, CORS with credentials
- **File Upload**: Multer-based image upload with validation and error handling  
- **Search & Filter**: Full-text search, price ranges, category filtering with pagination
- **Responsive Design**: Mobile-first Tailwind CSS design with modern UI components
- **State Management**: Redux Toolkit with cart persistence and optimistic favorites updates
- **Error Handling**: Centralized error handling with user-friendly toast notifications

## 🛠️ Tech Stack

### Frontend
- **React 18** with Vite for fast development
- **Redux Toolkit** for state management
- **React Router** for client-side routing
- **Tailwind CSS** for responsive styling
- **Axios** with credential support for API calls
- **Chart.js** for admin analytics
- **React Hot Toast** for notifications
- **Lucide React** for icons

### Backend
- **Node.js** with Express framework
- **MongoDB** with Mongoose ODM
- **JWT** authentication with HttpOnly cookies
- **bcrypt** for password hashing
- **Multer** for file uploads
- **Express Validator** for input validation
- **Helmet** for security headers
- **Express Rate Limit** for API protection
- **CORS** configured for credentials

## 📁 Project Structure

```
bakery-ecommerce/
├── backend/
│   ├── package.json
│   ├── server.js
│   ├── config/db.js
│   ├── models/            # MongoDB schemas
│   ├── routes/            # API endpoints
│   ├── controllers/       # Business logic
│   ├── middleware/        # Auth, upload, validation
│   ├── utils/seed.js      # Database seeding
│   ├── uploads/           # Uploaded images
│   └── env.example        # Environment template
├── frontend/
│   ├── package.json
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── api/api.js     # Axios configuration
│       ├── app/store.js   # Redux store
│       ├── features/      # Redux slices
│       ├── pages/         # React pages
│       ├── components/    # Reusable components
│       └── styles/        # Global CSS
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- Git

### 1. Clone and Setup

```bash
# Clone the repository
git clone <repository-url>
cd bakery-ecommerce

# Setup backend
cd backend
npm install
cp env.example .env

# Setup frontend  
cd ../frontend
npm install
```

### 2. Environment Configuration

Create `backend/.env` from the template:

```env
# Database
MONGO_URI=mongodb://localhost:27017/bakery-ecommerce

# JWT Secret (change in production!)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Server Configuration
PORT=5000
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173

# Base URL for serving images
BASE_URL=http://localhost:5000

# Security (set to true in production with HTTPS)
COOKIE_SECURE=false
```

### 3. Seed the Database

```bash
cd backend
npm run seed
```

This creates:
- 4 categories (Cakes, Pastries, Breads, Cookies)
- 12 sample products with placeholder images
- Admin user: `admin@bakery.local` / `Bakery123!`
- Customer user: `user@bakery.local` / `User123!`

### 4. Start Development Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend  
npm run dev
```

### 5. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/health

## 🧪 Testing the Application

### Customer Flow Testing

1. **Browse Products**
   - Visit http://localhost:5173
   - Browse different categories
   - Use search functionality
   - Apply price filters

2. **User Registration/Login**
   - Register a new account or use: `user@bakery.local` / `User123!`
   - Verify JWT cookie authentication

3. **Favorites Testing**
   - Click heart icons on products (★ toggles to ♥)
   - Visit `/favorites` page  
   - Remove items from favorites
   - Add favorites to cart

4. **Shopping Cart**
   - Add products to cart
   - Update quantities
   - Remove items
   - Verify cart persists on page refresh

5. **Checkout Process**
   - Proceed to checkout (requires login)
   - Fill shipping information
   - Complete order
   - View order confirmation

### Admin Flow Testing

1. **Admin Login**
   - Visit http://localhost:5173/admin/login
   - Login with: `admin@bakery.local` / `Bakery123!`

2. **Dashboard**
   - View sales overview
   - Check recent orders
   - Review low stock alerts

3. **Product Management**
   - Create new products with image upload
   - Edit existing products
   - Manage stock levels

4. **Order Management**
   - View all orders
   - Update order status
   - Filter by status and date

5. **Reports**
   - View sales charts (Chart.js)
   - Analyze top-selling products
   - Export data for different periods

## 🔧 API Endpoints

### Authentication
- `POST /auth/register` - Register user
- `POST /auth/login` - Login user  
- `GET /auth/me` - Get current user
- `POST /auth/logout` - Logout user

### Products
- `GET /products` - Get products (with filters)
- `GET /products/:id` - Get single product
- `GET /products/featured` - Get featured products
- `POST /products` - Create product (admin)
- `PUT /products/:id` - Update product (admin)
- `DELETE /products/:id` - Delete product (admin)

### Favorites  
- `GET /favorites` - Get user's favorites
- `POST /favorites/:productId` - Add to favorites
- `DELETE /favorites/:productId` - Remove from favorites
- `PUT /favorites/:productId/toggle` - Toggle favorite status

### Orders
- `POST /orders` - Create order
- `GET /orders` - Get user's orders
- `GET /orders/:id` - Get single order
- `PUT /orders/:id/status` - Update order status (admin)

### Categories
- `GET /categories` - Get all categories
- `POST /categories` - Create category (admin)
- `PUT /categories/:id` - Update category (admin)
- `DELETE /categories/:id` - Delete category (admin)

### Reports (Admin)
- `GET /reports/sales` - Sales analytics
- `GET /reports/products/top` - Top selling products  
- `GET /reports/dashboard` - Dashboard statistics

## 🔒 Security Features

- **JWT HttpOnly Cookies**: Secure token storage prevents XSS attacks
- **Password Hashing**: bcrypt with salt rounds for secure password storage
- **Rate Limiting**: 5 auth attempts per 15 minutes per IP
- **Input Validation**: Express-validator on all inputs
- **CORS with Credentials**: Proper cross-origin configuration
- **Helmet**: Security headers for production
- **Role-based Access**: Protected admin routes
- **File Upload Security**: Type and size validation for images

## 🚀 Production Deployment

### Environment Variables for Production

```env
NODE_ENV=production
MONGO_URI=<your-production-mongodb-uri>
JWT_SECRET=<secure-random-secret-256-bits>
FRONTEND_URL=https://yourdomain.com
BASE_URL=https://api.yourdomain.com
COOKIE_SECURE=true
```

### Security Checklist

- [ ] Change default passwords (`admin@bakery.local`, `user@bakery.local`)
- [ ] Use strong JWT secret (256-bit random key)
- [ ] Enable HTTPS and set `COOKIE_SECURE=true`
- [ ] Use production MongoDB with authentication
- [ ] Configure proper CORS origins
- [ ] Set up file upload to S3/CloudFront instead of local storage
- [ ] Implement real payment processing (Stripe, PayPal)
- [ ] Add email notifications for orders
- [ ] Set up monitoring and logging
- [ ] Configure reverse proxy (nginx)
- [ ] Enable MongoDB SSL connections

### Build Commands

```bash
# Build frontend
cd frontend
npm run build

# Start production backend
cd backend  
npm start
```

## 🧩 Key Implementation Details

### Favorites System
The favorites system uses optimistic updates for better UX:

```javascript
// Optimistic update in Redux
dispatch(optimisticToggleFavorite(productId))
// Then sync with backend
dispatch(toggleFavorite(productId))
// Rollback on error if needed
```

### Cart Persistence
Cart state is automatically saved to localStorage:

```javascript
// Auto-save on Redux state changes
store.subscribe(() => {
  localStorage.setItem('bakery-cart', JSON.stringify(state.cart))
})
```

### JWT Cookie Authentication
Secure authentication flow:

```javascript
// Backend: Set HttpOnly cookie
res.cookie('accessToken', token, {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
})

// Frontend: Axios with credentials
const api = axios.create({
  withCredentials: true // Sends cookies
})
```

## 🐛 Troubleshooting

### Common Issues

**1. CORS Errors**
- Ensure `FRONTEND_URL` in backend `.env` matches frontend URL
- Verify `withCredentials: true` in axios configuration

**2. Authentication Issues**
- Check JWT secret consistency
- Verify cookie settings (httpOnly, secure, sameSite)
- Ensure MongoDB connection is working

**3. Image Upload Issues**
- Check `backend/uploads` directory exists and is writable
- Verify file size limits (5MB default)
- Ensure supported image formats (jpg, png, gif)

**4. Database Connection**
- Verify MongoDB is running
- Check `MONGO_URI` in environment variables
- Ensure database permissions

### Development Tips

- Use Redux DevTools for debugging state
- Check browser Network tab for API calls
- Monitor MongoDB logs for query issues
- Use `npm run seed` to reset database

## 📝 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 🎯 Next Steps Checklist

To fully complete the application, follow these steps:

### 1. Initial Setup
- [ ] Run `cd backend && npm install`
- [ ] Run `cd frontend && npm install`
- [ ] Create `backend/.env` from `backend/env.example`
- [ ] Start MongoDB service

### 2. Database Setup
- [ ] Run `cd backend && npm run seed`
- [ ] Verify seed data created successfully

### 3. Start Development
- [ ] Run `cd backend && npm run dev` (Terminal 1)
- [ ] Run `cd frontend && npm run dev` (Terminal 2)
- [ ] Open http://localhost:5173

### 4. Test Core Features
- [ ] Register/Login as customer (`user@bakery.local` / `User123!`)
- [ ] Browse products and use search
- [ ] Add products to favorites (heart icon)
- [ ] Visit `/favorites` page
- [ ] Add items to cart and checkout
- [ ] Login as admin (`admin@bakery.local` / `Bakery123!`)
- [ ] Access admin dashboard at `/admin`
- [ ] Create a new product with image upload
- [ ] View sales reports and analytics

### 5. Customize for Production
- [ ] Change default passwords
- [ ] Set secure JWT secret
- [ ] Configure production database
- [ ] Set up real image storage (S3)
- [ ] Implement payment processing
- [ ] Add email notifications

**🎉 Congratulations! Your bakery e-commerce platform is ready to serve fresh digital goods!** 