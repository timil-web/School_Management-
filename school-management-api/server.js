const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { initializeDatabase, testConnection } = require('./config/database');
const schoolController = require('./controllers/schoolController');

const app = express();
const PORT = process.env.PORT || 3000;

// const path = require('path');

// // Set view engine to EJS
// app.set('view engine', 'ejs');
// app.set('views', path.join(__dirname, 'views'));  // folder where .ejs files will live


// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/', (req, res) => {
  // res.render('home', {
  //   title: 'School Management API',
  //   message: 'Welcome! The API is running 🚀'
  // });
  res.status(200).json({
    success: true,
    message: 'School Management API is running',
    version: '1.0.0',
    endpoints: {
      addSchool: 'POST /addSchool',
      listSchools: 'GET /listSchools?latitude={lat}&longitude={lon}'
    }
  });
});


// API endpoints directly defined
app.post('/addSchool', schoolController.addSchool);
app.get('/listSchools', schoolController.listSchools);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// Global error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);

  let error = {
    success: false,
    message: 'Internal Server Error'
  };

  // MySQL errors
  if (err.code === 'ER_DUP_ENTRY') {
    error.message = 'Duplicate entry';
    return res.status(409).json(error);
  }

  if (err.code === 'ER_NO_SUCH_TABLE') {
    error.message = 'Database table not found';
    return res.status(500).json(error);
  }

  // Validation errors
  if (err.name === 'ValidationError') {
    error.message = 'Validation Error';
    error.errors = err.details;
    return res.status(400).json(error);
  }

  // Default 500 error
  res.status(500).json(error);
});

// Initialize database and start server
async function startServer() {
  try {
    console.log('Starting server initialization...');
    console.log('Testing database connection...');
    
    // Test connection first
    const connectionTest = await testConnection();
    if (!connectionTest) {
      throw new Error('Database connection test failed');
    }
    
    console.log('Initializing database...');
    await initializeDatabase();
    
    app.listen(PORT, () => {
      console.log('=================================');
      console.log(`✅ Server is running on port ${PORT}`);
      console.log(`🔗 Health check: http://localhost:${PORT}/`);
      console.log(`➕ Add School: POST http://localhost:${PORT}/addSchool`);
      console.log(`📋 List Schools: GET http://localhost:${PORT}/listSchools?latitude={lat}&longitude={lon}`);
      console.log('=================================');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    console.error('Please check your database configuration in .env file');
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('Received SIGINT. Graceful shutdown...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('Received SIGTERM. Graceful shutdown...');
  process.exit(0);
});

startServer();