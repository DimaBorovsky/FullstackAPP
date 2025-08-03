const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const log4js = require('log4js');
const { Kafka } = require('kafkajs');

const logger = log4js.getLogger('database');

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 4000,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'fullstack_app',
  charset: 'utf8mb4',
  timezone: '+00:00'
};

let connection;
let kafka;

// Initialize Kafka for CDC
async function initializeKafka() {
  kafka = new Kafka({
    clientId: 'fullstack-app',
    brokers: [process.env.KAFKA_BROKER || 'localhost:9092']
  });
  
  const producer = kafka.producer();
  await producer.connect();
  
  logger.info('Kafka producer connected');
  return producer;
}

// Initialize database connection
async function initializeDatabase() {
  try {
    // Create connection without database first
    const tempConnection = await mysql.createConnection({
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.user,
      password: dbConfig.password
    });

    // Create database if it doesn't exist
    await tempConnection.execute(`CREATE DATABASE IF NOT EXISTS ${dbConfig.database}`);
    await tempConnection.end();

    // Connect to the specific database
    connection = await mysql.createConnection(dbConfig);
    
    // Create tables
    await createTables();
    
    // Create default user
    await createDefaultUser();
    
    logger.info('Database initialized successfully');
    return connection;
  } catch (error) {
    logger.error('Database initialization failed:', error);
    throw error;
  }
}

// Create database tables
async function createTables() {
  const createUsersTable = `
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(50) UNIQUE NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `;

  const createTokensTable = `
    CREATE TABLE IF NOT EXISTS user_tokens (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      token VARCHAR(500) NOT NULL,
      expires_at TIMESTAMP NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `;

  const createActivityLogsTable = `
    CREATE TABLE IF NOT EXISTS activity_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT,
      action VARCHAR(100) NOT NULL,
      ip_address VARCHAR(45),
      user_agent TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    )
  `;

  try {
    await connection.execute(createUsersTable);
    await connection.execute(createTokensTable);
    await connection.execute(createActivityLogsTable);
    logger.info('Database tables created successfully');
  } catch (error) {
    logger.error('Error creating tables:', error);
    throw error;
  }
}

// Create default user
async function createDefaultUser() {
  try {
    const defaultUser = {
      username: 'admin',
      email: 'admin@example.com',
      password: 'admin123'
    };

    // Check if user already exists
    const [existingUsers] = await connection.execute(
      'SELECT id FROM users WHERE username = ? OR email = ?',
      [defaultUser.username, defaultUser.email]
    );

    if (existingUsers.length === 0) {
      const hashedPassword = await bcrypt.hash(defaultUser.password, 12);
      
      await connection.execute(
        'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
        [defaultUser.username, defaultUser.email, hashedPassword]
      );
      
      logger.info('Default user created successfully');
    } else {
      logger.info('Default user already exists');
    }
  } catch (error) {
    logger.error('Error creating default user:', error);
    throw error;
  }
}

// Get database connection
function getConnection() {
  return connection;
}

// Log database changes for CDC
async function logDatabaseChange(table, operation, data) {
  try {
    const changeLog = {
      timestamp: new Date().toISOString(),
      table,
      operation,
      data,
      source: 'database'
    };

    logger.info('Database Change:', JSON.stringify(changeLog));

    // Send to Kafka if available
    if (kafka) {
      const producer = kafka.producer();
      await producer.connect();
      await producer.send({
        topic: 'database-changes',
        messages: [
          { value: JSON.stringify(changeLog) }
        ]
      });
      await producer.disconnect();
    }
  } catch (error) {
    logger.error('Error logging database change:', error);
  }
}

module.exports = {
  initializeDatabase,
  initializeKafka,
  getConnection,
  logDatabaseChange
}; 