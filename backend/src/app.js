require('dotenv').config();

const express = require('express');
const cors = require('cors');

// DB
const { connectDB } = require('./config/database');

// Routes
const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/users/user.routes');
const productRoutes = require('./modules/products/product.routes');
const orderRoutes = require('./modules/orders/order.routes');
const inventoryRoutes = require('./modules/inventory/inventory.routes');

// Middleware
const errorMiddleware = require('./core/middlewares/error.middleware');

const app = express();

/* ================== MIDDLEWARE ================== */
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* ================== CONNECT DB ================== */
connectDB();

/* ================== ROUTES ================== */
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/inventory', inventoryRoutes);

/* ================== NOT FOUND ================== */
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: 'API Not Found',
  });
});

/* ================== ERROR HANDLER ================== */
app.use(errorMiddleware);

module.exports = app;