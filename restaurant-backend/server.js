// Restaurant Backend Server - MVC Structure
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { testConnection } = require('./utils/database');

// Import MVC Routes
const customerRoutes = require('./routes/customerRoutes');
const tableRoutes = require('./routes/tableRoutes');
const reservationRoutes = require('./routes/reservationRoutes');
const menuItemRoutes = require('./routes/menuItemRoutes');
const orderRoutes = require('./routes/orderRoutes');
const orderItemRoutes = require('./routes/orderItemRoutes');
const userRoutes = require('./routes/userRoutes');



// Create Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));



// Enable CORS for frontend-backend communication
app.use(cors({
  origin: 'http://localhost:3000', // Your React app's URL
  credentials: true
}));


// Simple test route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Restaurant Backend MVC is Running!',
    status: 'success',
    version: '1.0.0'
  });
});

// Health check route
app.get('/health', async (req, res) => {
  try {
    await testConnection();
    res.json({ 
      status: 'healthy',
      database: 'connected',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      status: 'unhealthy',
      database: 'disconnected',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// MVC Routes
app.use('/api/customers', customerRoutes);
app.use('/api/tables', tableRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/menu-items', menuItemRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/order-items', orderItemRoutes);
app.use('/api/users', userRoutes);


// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Global error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// Start server
app.listen(PORT, async () => {
  console.log(` MVC Server running on http://localhost:${PORT}`);
  
  // Test database connection on startup
  await testConnection();
});

module.exports = app;