const { Pool } = require('pg');

const DBPool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'myrestaurant-db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'yema@1314',
});

DBPool.on('error', (err, client) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

// Test database connection
async function testConnection() {
  try {
    const client = await DBPool.connect();
    console.log('✅ Database connected successfully');
    client.release();
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
  }
}

// Simple query function
async function query(text, params) {
  try {
    const result = await DBPool.query(text, params);
    return result;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

module.exports = {
  DBPool,
  query,
  testConnection
};
