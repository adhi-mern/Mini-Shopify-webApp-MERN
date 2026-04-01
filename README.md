# 🛍️ ShopifyMini — MERN Stack Inventory & Order Management System

A full-stack Mini Shopify Admin built with MongoDB, Express, React, and Node.js.

---

## 📁 Complete Project Structure

```
mini-shopify/
│
├── backend/
│   ├── server.js                        ← Express app entry, all middleware + routes registered
│   ├── package.json
│   ├── .env.example                     ← Copy to .env and fill in your values
│   │
│   ├── config/
│   │   ├── db.js                        ← MongoDB connection via Mongoose
│   │   └── seed.js                      ← Seeds demo admin, customer, 8 products
│   │
│   ├── models/
│   │   ├── User.js                      ← name, email, password (hashed), role (admin|customer)
│   │   ├── Product.js                   ← name, price, stock, category, description, isActive
│   │   ├── Order.js                     ← customer ref, items[], totalPrice, status, shippingAddress
│   │   └── Cart.js                      ← user ref, items[] with product ref + quantity
│   │
│   ├── controllers/
│   │   ├── authController.js            ← register, login, getMe
│   │   ├── productController.js         ← CRUD + search, filter, categories, pagination
│   │   ├── orderController.js           ← createOrder (deducts stock), getOrders, updateStatus
│   │   ├── cartController.js            ← getCart, addToCart, updateItem, removeItem, clearCart
│   │   ├── dashboardController.js       ← admin stats (sales, orders, low stock, charts data)
│   │   └── paymentController.js         ← Stripe createPaymentIntent + confirmPayment
│   │
│   ├── middleware/
│   │   ├── auth.js                      ← protect (JWT verify) + authorize (role check)
│   │   └── validate.js                  ← express-validator error handler
│   │
│   └── routes/
│       ├── authRoutes.js                ← POST /register, POST /login, GET /me
│       ├── productRoutes.js             ← GET|POST /products, PUT|DELETE /products/:id
│       ├── orderRoutes.js               ← POST /orders, GET /orders, PUT /orders/:id/status
│       ├── cartRoutes.js                ← GET|POST /cart, PUT|DELETE /cart/:productId
│       ├── dashboardRoutes.js           ← GET /dashboard/admin, GET /dashboard/customer
│       └── paymentRoutes.js             ← POST /payment/create-intent, POST /payment/confirm
│
└── frontend/
    ├── package.json
    ├── .env.example
    ├── public/
    │   └── index.html
    └── src/
        ├── index.js                     ← ReactDOM.createRoot entry
        ├── index.css                    ← Global styles, CSS variables, dark theme
        ├── App.js                       ← BrowserRouter, all Routes, ProtectedRoute guard
        │
        ├── utils/
        │   └── api.js                   ← Axios instance, auto-attach JWT, 401 redirect
        │
        ├── context/
        │   ├── AuthContext.js           ← user state, login(), register(), logout()
        │   └── CartContext.js           ← cart state, addToCart(), updateItem(), removeItem()
        │
        ├── components/
        │   ├── Navbar.jsx               ← Sticky nav, role-based links, cart badge
        │   └── Layout.jsx               ← Navbar + centered <main> wrapper
        │
        └── pages/
            ├── auth/
            │   ├── Login.jsx            ← Email/password form, demo account quick-fill
            │   └── Register.jsx         ← Name/email/password, auto-login after register
            │
            ├── admin/
            │   ├── Dashboard.jsx        ← Stats cards, LineChart, BarChart, low-stock alerts
            │   ├── Products.jsx         ← Table with search/pagination, create/edit/delete modal
            │   └── Orders.jsx           ← Expandable order list, filter by status, update status
            │
            └── customer/
                ├── Shop.jsx             ← Product grid, search, category pills, price range, pagination
                ├── Cart.jsx             ← Line items, qty +/−, subtotal, go to checkout
                ├── Checkout.jsx         ← Shipping address form, order summary, place order
                └── OrderHistory.jsx     ← Expandable order cards with status badges
```

---

## 🚀 Step-by-Step Setup

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (or local MongoDB)
- Git

---

### Step 1 — Clone / Create Project

```bash
# If using this repo
git clone <your-repo-url>
cd mini-shopify

# Or scaffold from scratch
mkdir mini-shopify && cd mini-shopify
```

---

### Step 2 — Backend Setup

```bash
cd backend
npm install
```

Copy and fill in environment variables:
```bash
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/mini-shopify
JWT_SECRET=your_super_secret_key_min_32_chars
JWT_EXPIRE=7d
STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxx        # optional
EMAIL_HOST=smtp.gmail.com                      # optional
EMAIL_PORT=587
EMAIL_USER=you@gmail.com
EMAIL_PASS=your_app_password
CLIENT_URL=http://localhost:3000
```

Seed the database with demo data:
```bash
node config/seed.js
```

Start the backend server:
```bash
# Development (with auto-restart)
npm run dev

# Production
npm start
```

✅ API running at `http://localhost:5000`

---

### Step 3 — Frontend Setup

```bash
cd ../frontend
npm install
```

Copy environment variables:
```bash
cp .env.example .env
```

Edit `.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxx   # optional
```

Start the React dev server:
```bash
npm start
```

✅ App running at `http://localhost:3000`

---

### Step 4 — Login with Demo Accounts

| Role     | Email                  | Password      |
|----------|------------------------|---------------|
| Admin    | admin@demo.com         | admin123      |
| Customer | customer@demo.com      | customer123   |

---

## 📡 API Documentation

### Auth — `/api/auth`

| Method | Endpoint        | Access  | Description            |
|--------|-----------------|---------|------------------------|
| POST   | /register       | Public  | Create customer account|
| POST   | /login          | Public  | Login, returns JWT     |
| GET    | /me             | Private | Get logged-in user     |

**POST /login — Request Body:**
```json
{ "email": "admin@demo.com", "password": "admin123" }
```
**Response:**
```json
{ "success": true, "token": "eyJ...", "user": { "id": "...", "name": "Admin", "role": "admin" } }
```

---

### Products — `/api/products`

| Method | Endpoint            | Access  | Description              |
|--------|---------------------|---------|--------------------------|
| GET    | /products           | Public  | List with search/filter  |
| GET    | /products/categories| Public  | Distinct category list   |
| GET    | /products/:id       | Public  | Single product           |
| POST   | /products           | Admin   | Create product           |
| PUT    | /products/:id       | Admin   | Update product           |
| DELETE | /products/:id       | Admin   | Soft delete product      |

**Query Params for GET /products:**
```
?search=shoes&category=Footwear&minPrice=20&maxPrice=100&page=1&limit=12
```

**POST /products — Body:**
```json
{
  "name": "Wireless Headphones",
  "price": 79.99,
  "stock": 25,
  "category": "Electronics",
  "description": "Premium sound quality."
}
```

---

### Orders — `/api/orders`

| Method | Endpoint              | Access        | Description              |
|--------|-----------------------|---------------|--------------------------|
| POST   | /orders               | Customer      | Place order (deducts stock)|
| GET    | /orders               | Admin/Customer| Admin: all; Customer: own|
| GET    | /orders/:id           | Private       | Single order detail      |
| PUT    | /orders/:id/status    | Admin         | Update order status      |

**POST /orders — Body:**
```json
{
  "items": [
    { "product": "64abc...", "quantity": 2 },
    { "product": "64def...", "quantity": 1 }
  ],
  "shippingAddress": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zip": "10001",
    "country": "USA"
  }
}
```

**PUT /orders/:id/status — Body:**
```json
{ "status": "shipped" }
```
Valid statuses: `pending` → `confirmed` → `shipped` → `delivered` | `cancelled`

---

### Cart — `/api/cart`

| Method | Endpoint            | Access   | Description             |
|--------|---------------------|----------|-------------------------|
| GET    | /cart               | Customer | Get user's cart         |
| POST   | /cart               | Customer | Add item to cart        |
| PUT    | /cart/:productId    | Customer | Update item quantity    |
| DELETE | /cart/:productId    | Customer | Remove specific item    |
| DELETE | /cart               | Customer | Clear entire cart       |

---

### Dashboard — `/api/dashboard`

| Method | Endpoint             | Access   | Description             |
|--------|----------------------|----------|-------------------------|
| GET    | /dashboard/admin     | Admin    | Full stats + charts     |
| GET    | /dashboard/customer  | Customer | Personal stats          |

---

### Payment — `/api/payment`

| Method | Endpoint                  | Access   | Description             |
|--------|---------------------------|----------|-------------------------|
| POST   | /payment/create-intent    | Customer | Stripe payment intent   |
| POST   | /payment/confirm          | Customer | Confirm payment         |

---

## ✨ Features

- 🔐 JWT Authentication with role-based access control
- 👑 Admin: manage products, update order status, view analytics
- 🛒 Customer: shop, cart, checkout, order history
- 📊 Admin dashboard with sales charts (Recharts)
- ⚠️ Low stock alerts (threshold: 5 units)
- 🔍 Product search, category filters, price range, pagination
- 💳 Stripe payment integration (test mode)
- 📦 Automatic stock deduction on order; restored on cancellation
- 🌑 Full dark mode UI with smooth interactions

---

## 🌐 Deployment

### Backend → Render / Railway

1. Push backend folder to GitHub
2. Create new Web Service on Render
3. Set environment variables in dashboard
4. Build command: `npm install`
5. Start command: `npm start`

### Frontend → Vercel / Netlify

1. Push frontend folder to GitHub
2. Import repo on Vercel
3. Set `REACT_APP_API_URL=https://your-backend.onrender.com/api`
4. Deploy

### MongoDB → Atlas

1. Create free cluster at mongodb.com
2. Add database user + whitelist `0.0.0.0/0`
3. Copy connection string to `MONGO_URI`
4. Run `node config/seed.js` once after deploying backend

---

## 🛠 Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 18, React Router v6, Recharts |
| Styling    | Plain CSS with CSS Variables        |
| HTTP       | Axios with interceptors             |
| Backend    | Node.js, Express 4                  |
| Database   | MongoDB + Mongoose                  |
| Auth       | JWT + bcryptjs                      |
| Payments   | Stripe (test mode)                  |
| Deployment | Render + Vercel + MongoDB Atlas     |
