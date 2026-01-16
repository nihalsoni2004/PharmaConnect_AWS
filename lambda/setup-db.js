/**
 * Database Setup Script
 * Run this once to create the pharmaconnect database and tables
 */

const mysql = require('mysql2/promise');

const config = {
  host: 'pharmaconnect-db.c9gym2mscmif.ap-south-1.rds.amazonaws.com',
  user: 'admin',
  password: 'PharmaConnect2025!',
  port: 3306
};

async function setup() {
  console.log('🔄 Connecting to RDS MySQL...');
  
  const connection = await mysql.createConnection(config);
  
  console.log('✅ Connected to RDS');
  
  // Create database
  console.log('🔄 Creating database...');
  await connection.query('CREATE DATABASE IF NOT EXISTS pharmaconnect');
  await connection.query('USE pharmaconnect');
  console.log('✅ Database "pharmaconnect" created');
  
  // Create tables
  console.log('🔄 Creating tables...');
  
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS carts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      shop_id VARCHAR(255) NOT NULL UNIQUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_shop_id (shop_id)
    )
  `);
  console.log('  ✅ Table "carts" created');
  
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS cart_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      cart_id INT NOT NULL,
      medicine_id VARCHAR(255) NOT NULL,
      medicine_name VARCHAR(255) NOT NULL,
      brand_name VARCHAR(255) NOT NULL,
      variant VARCHAR(255),
      quantity INT NOT NULL DEFAULT 1,
      price DECIMAL(10, 2) NOT NULL,
      agency_id VARCHAR(255) NOT NULL,
      agency_name VARCHAR(255) NOT NULL,
      image_url VARCHAR(500),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (cart_id) REFERENCES carts(id) ON DELETE CASCADE,
      INDEX idx_cart_id (cart_id),
      INDEX idx_agency_id (agency_id)
    )
  `);
  console.log('  ✅ Table "cart_items" created');
  
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      shop_id VARCHAR(255) NOT NULL,
      shop_name VARCHAR(255) NOT NULL,
      agency_id VARCHAR(255) NOT NULL,
      agency_name VARCHAR(255) NOT NULL,
      buyer_name VARCHAR(255) NOT NULL,
      buyer_phone VARCHAR(20),
      buyer_address TEXT,
      total_amount DECIMAL(10, 2) NOT NULL,
      status ENUM('PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED') DEFAULT 'PENDING',
      order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_shop_id (shop_id),
      INDEX idx_agency_id (agency_id),
      INDEX idx_status (status)
    )
  `);
  console.log('  ✅ Table "orders" created');
  
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS order_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_id INT NOT NULL,
      medicine_id VARCHAR(255) NOT NULL,
      medicine_name VARCHAR(255) NOT NULL,
      brand_name VARCHAR(255) NOT NULL,
      variant VARCHAR(255),
      quantity INT NOT NULL,
      price DECIMAL(10, 2) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      INDEX idx_order_id (order_id)
    )
  `);
  console.log('  ✅ Table "order_items" created');
  
  // Show tables
  const [tables] = await connection.query('SHOW TABLES');
  console.log('\n📋 Tables in pharmaconnect database:');
  tables.forEach(t => console.log('   -', Object.values(t)[0]));
  
  await connection.end();
  console.log('\n🎉 Database setup complete!');
}

setup().catch(err => {
  console.error('❌ Setup failed:', err.message);
  process.exit(1);
});
