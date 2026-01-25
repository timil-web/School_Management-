const mysql = require('mysql2/promise');
require('dotenv').config();

// Configuration for database creation (without specifying database)
const dbConfigWithoutDB = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  port: process.env.DB_PORT || 3306,
  password: process.env.DB_PASSWORD,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// Configuration with database specified
const dbConfig = {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

const pool = mysql.createPool(dbConfig);

// Function to initialize database and create table
async function initializeDatabase() {
  let connection;
  try {
    // First, connect without specifying database to create it
    const tempPool = mysql.createPool(dbConfigWithoutDB);
    connection = await tempPool.getConnection();
    
    // Create database if not exists - use query instead of execute for DDL commands
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
    console.log(`Database '${process.env.DB_NAME}' ensured to exist`);
    
    connection.release();
    await tempPool.end();
    
    // Now connect to the specific database
    const dbConnection = await pool.getConnection();
    
    // Create schools table - use query for DDL commands
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS schools (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      address VARCHAR(500) NOT NULL,
      latitude FLOAT NOT NULL,
      longitude FLOAT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_coordinates (latitude, longitude)
    )
    `;
    
    await dbConnection.query(createTableQuery);
    console.log('Schools table created successfully');
    
    dbConnection.release();
    console.log('Database initialization completed successfully');
    
  } catch (error) {
    console.error('Database initialization error:', error);
    if (connection) connection.release();
    throw error;
  }
}

// Test database connection
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    await connection.query('SELECT 1');
    connection.release();
    console.log('Database connection test successful');
    return true;
  } catch (error) {
    console.error('Database connection test failed:', error);
    return false;
  }
}

module.exports = { pool, initializeDatabase, testConnection };
