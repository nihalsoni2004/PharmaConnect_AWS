/**
 * Local Development Server for PharmaConnect RDS API
 * 
 * This server runs locally and connects to AWS RDS MySQL
 * Use this for development instead of deploying to Lambda
 * 
 * Run: node server.js
 */

const http = require('http');
const mysql = require('mysql2/promise');
const crypto = require('crypto');
const Razorpay = require('razorpay');
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, GetCommand, UpdateCommand, ScanCommand, DeleteCommand } = require("@aws-sdk/lib-dynamodb");
require('dotenv').config({ path: '../.env.local' });

const PORT = 3001;

// DynamoDB configuration
const dynamoConfig = {
  region: process.env.AWS_REGION || "ap-south-1"
};

// Add credentials if provided in environment variables
if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
  dynamoConfig.credentials = {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  };
}

const dynamoClient = new DynamoDBClient(dynamoConfig);
const docClient = DynamoDBDocumentClient.from(dynamoClient);

const AGENCY_TABLE = "Agency-rg4fm5n5rzfu7dislaivprahui-dev";
const SHOP_TABLE = "Shop-rg4fm5n5rzfu7dislaivprahui-dev";

// Razorpay configuration
const razorpayClient = (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET)
  ? new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    })
  : null;

function ensureRazorpayConfigured() {
  if (!razorpayClient) {
    throw new Error('Razorpay is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.');
  }
}

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'pharmaconnect-db.c9gym2mscmif.ap-south-1.rds.amazonaws.com',
  user: process.env.DB_USER || 'admin',
  password: process.env.DB_PASSWORD || 'PharmaConnect2025!',
  database: process.env.DB_NAME || 'pharmaconnect',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000
};

let pool = null;

// Initialize connection pool
async function getPool() {
  if (!pool) {
    try {
      pool = mysql.createPool(dbConfig);
      // Test connection
      const connection = await pool.getConnection();
      console.log('✅ Connected to RDS MySQL database');
      connection.release();
      
      // Handle pool errors to prevent crashes
      pool.on('error', (err) => {
        console.error('Database pool error:', err.message);
        if (err.code === 'ECONNRESET' || err.code === 'PROTOCOL_CONNECTION_LOST') {
          pool = null; // Reset pool to create new connections
        }
      });
    } catch (error) {
      console.error('❌ Failed to connect to database:', error.message);
      throw error;
    }
  }
  return pool;
}

// Initialize database tables
async function initDatabase() {
  const pool = await getPool();
  
  const tables = [
    `CREATE TABLE IF NOT EXISTS carts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      shop_id VARCHAR(255) NOT NULL UNIQUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_shop_id (shop_id)
    )`,
    `CREATE TABLE IF NOT EXISTS cart_items (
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
    )`,
    `CREATE TABLE IF NOT EXISTS orders (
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
    )`,
    `CREATE TABLE IF NOT EXISTS order_items (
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
    )`
  ];
  
  for (const sql of tables) {
    await pool.execute(sql);
  }
  console.log('✅ Database tables initialized');
}

// ==================== CART OPERATIONS ====================

async function getCart(shopId) {
  const pool = await getPool();
  
  let [carts] = await pool.execute('SELECT * FROM carts WHERE shop_id = ?', [shopId]);
  
  let cart;
  if (carts.length === 0) {
    const [result] = await pool.execute('INSERT INTO carts (shop_id) VALUES (?)', [shopId]);
    cart = { id: result.insertId, shop_id: shopId, items: [] };
  } else {
    cart = carts[0];
    const [items] = await pool.execute('SELECT * FROM cart_items WHERE cart_id = ?', [cart.id]);
    cart.items = items;
  }
  
  return cart;
}

async function addToCart(shopId, item) {
  const pool = await getPool();
  let cart = await getCart(shopId);
  
  // Convert undefined to null for SQL compatibility
  const variant = item.variant || null;
  const brand_name = item.brand_name || null;
  const image_url = item.image_url || null;
  
  const [existing] = await pool.execute(
    'SELECT * FROM cart_items WHERE cart_id = ? AND medicine_id = ? AND (variant = ? OR (variant IS NULL AND ? IS NULL))',
    [cart.id, item.medicine_id, variant, variant]
  );
  
  if (existing.length > 0) {
    await pool.execute('UPDATE cart_items SET quantity = quantity + ? WHERE id = ?', [item.quantity, existing[0].id]);
  } else {
    await pool.execute(
      `INSERT INTO cart_items (cart_id, medicine_id, medicine_name, brand_name, variant, quantity, price, agency_id, agency_name, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [cart.id, item.medicine_id, item.medicine_name, brand_name, variant, 
       item.quantity, item.price, item.agency_id, item.agency_name, image_url]
    );
  }
  
  return await getCart(shopId);
}

async function updateCartItem(shopId, itemId, quantity) {
  const pool = await getPool();
  
  if (quantity <= 0) {
    await pool.execute('DELETE FROM cart_items WHERE id = ?', [itemId]);
  } else {
    await pool.execute('UPDATE cart_items SET quantity = ? WHERE id = ?', [quantity, itemId]);
  }
  
  return await getCart(shopId);
}

async function removeFromCart(shopId, itemId) {
  const pool = await getPool();
  await pool.execute('DELETE FROM cart_items WHERE id = ?', [itemId]);
  return await getCart(shopId);
}

async function clearCart(shopId) {
  const pool = await getPool();
  const cart = await getCart(shopId);
  if (cart.id) {
    await pool.execute('DELETE FROM cart_items WHERE cart_id = ?', [cart.id]);
  }
}

async function getCartTotal(shopId) {
  const cart = await getCart(shopId);
  const items = cart.items || [];
  const total = items.reduce((sum, item) => {
    const price = parseFloat(String(item.price || 0));
    const quantity = parseInt(String(item.quantity || 0), 10);
    return sum + (price * quantity);
  }, 0);
  return { cart, total };
}

// ==================== ORDER OPERATIONS ====================

async function createOrdersFromCart(shopId, shopName, buyerName, buyerPhone, buyerAddress) {
  const pool = await getPool();
  const cart = await getCart(shopId);
  
  // Convert undefined to null for SQL compatibility
  shopName = shopName || 'Shop';
  buyerName = buyerName || 'Customer';
  buyerPhone = buyerPhone || null;
  buyerAddress = buyerAddress || null;
  
  if (!cart.items || cart.items.length === 0) {
    throw new Error('Cart is empty');
  }
  
  const itemsByAgency = {};
  for (const item of cart.items) {
    if (!itemsByAgency[item.agency_id]) {
      itemsByAgency[item.agency_id] = { agency_id: item.agency_id, agency_name: item.agency_name, items: [], total: 0 };
    }
    itemsByAgency[item.agency_id].items.push(item);
    itemsByAgency[item.agency_id].total += parseFloat(item.price) * item.quantity;
  }
  
  const orders = [];
  
  for (const agencyId of Object.keys(itemsByAgency)) {
    const agencyData = itemsByAgency[agencyId];
    
    const [orderResult] = await pool.execute(
      `INSERT INTO orders (shop_id, shop_name, agency_id, agency_name, buyer_name, buyer_phone, buyer_address, total_amount, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PENDING')`,
      [shopId, shopName, agencyData.agency_id, agencyData.agency_name, buyerName, buyerPhone, buyerAddress, agencyData.total]
    );
    
    const orderId = orderResult.insertId;
    
    for (const item of agencyData.items) {
      await pool.execute(
        `INSERT INTO order_items (order_id, medicine_id, medicine_name, brand_name, variant, quantity, price)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [orderId, item.medicine_id, item.medicine_name, item.brand_name || null, item.variant || null, item.quantity, item.price]
      );
    }
    
    orders.push({
      id: orderId, shop_id: shopId, shop_name: shopName,
      agency_id: agencyData.agency_id, agency_name: agencyData.agency_name,
      total_amount: agencyData.total, status: 'PENDING', items: agencyData.items
    });
  }
  
  await clearCart(shopId);
  return orders;
}

async function getShopOrders(shopId) {
  const pool = await getPool();
  const [orders] = await pool.execute('SELECT * FROM orders WHERE shop_id = ? ORDER BY order_date DESC', [shopId]);
  
  for (const order of orders) {
    const [items] = await pool.execute('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
    order.items = items;
  }
  
  return orders;
}

async function getAgencyOrders(agencyId) {
  const pool = await getPool();
  const [orders] = await pool.execute('SELECT * FROM orders WHERE agency_id = ? ORDER BY order_date DESC', [agencyId]);
  
  for (const order of orders) {
    const [items] = await pool.execute('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
    order.items = items;
  }
  
  return orders;
}

// Get orders by agency name (for demo - matches dummy data agency names)
async function getAgencyOrdersByName(agencyName) {
  const pool = await getPool();
  const [orders] = await pool.execute('SELECT * FROM orders WHERE agency_name = ? ORDER BY order_date DESC', [agencyName]);
  
  for (const order of orders) {
    const [items] = await pool.execute('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
    order.items = items;
  }
  
  return orders;
}

// Get all orders (for agency demo purposes)
async function getAllOrders() {
  const pool = await getPool();
  const [orders] = await pool.execute('SELECT * FROM orders ORDER BY order_date DESC');
  
  for (const order of orders) {
    const [items] = await pool.execute('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
    order.items = items;
  }
  
  return orders;
}

async function getOrder(orderId) {
  const pool = await getPool();
  const [orders] = await pool.execute('SELECT * FROM orders WHERE id = ?', [orderId]);
  
  if (orders.length === 0) throw new Error('Order not found');
  
  const order = orders[0];
  const [items] = await pool.execute('SELECT * FROM order_items WHERE order_id = ?', [orderId]);
  order.items = items;
  
  return order;
}

async function updateOrderStatus(orderId, status) {
  const pool = await getPool();
  await pool.execute('UPDATE orders SET status = ? WHERE id = ?', [status, orderId]);
  return await getOrder(orderId);
}

// ==================== HTTP SERVER ====================

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        resolve({});
      }
    });
    req.on('error', reject);
  });
}

function sendJSON(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url, `http://localhost:${PORT}`);
  const url = parsedUrl.pathname;
  const method = req.method;
  const query = Object.fromEntries(parsedUrl.searchParams);
  
  // Handle CORS
  if (method === 'OPTIONS') {
    sendJSON(res, 200, {});
    return;
  }
  
  try {
    const body = await parseBody(req);
    console.log(`${method} ${url}`, body);
    
    // Cart routes
    if (url === '/api/cart/add' && method === 'POST') {
      const result = await addToCart(body.shop_id, body.item);
      return sendJSON(res, 200, result);
    }
    
    if (url === '/api/cart/update' && method === 'PUT') {
      const result = await updateCartItem(body.shop_id, body.item_id, body.quantity);
      return sendJSON(res, 200, result);
    }
    
    if (url === '/api/cart/remove' && method === 'DELETE') {
      const result = await removeFromCart(body.shop_id, body.item_id);
      return sendJSON(res, 200, result);
    }
    
    if (url.match(/^\/api\/cart\/[^/]+$/) && method === 'GET') {
      const shopId = url.split('/').pop();
      const result = await getCart(shopId);
      return sendJSON(res, 200, result);
    }
    
    if (url.match(/^\/api\/cart\/[^/]+$/) && method === 'DELETE') {
      const shopId = url.split('/').pop();
      await clearCart(shopId);
      return sendJSON(res, 200, { message: 'Cart cleared' });
    }
    
    // Order routes
    if (url === '/api/orders/create-from-cart' && method === 'POST') {
      const result = await createOrdersFromCart(body.shop_id, body.shop_name, body.buyer_name, body.buyer_phone, body.buyer_address);
      return sendJSON(res, 200, result);
    }
    
    if (url.match(/^\/api\/orders\/shop\/[^/]+$/) && method === 'GET') {
      const shopId = url.split('/').pop();
      const result = await getShopOrders(shopId);
      return sendJSON(res, 200, result);
    }
    
    if (url.match(/^\/api\/orders\/agency\/[^/]+$/) && method === 'GET') {
      const agencyId = url.split('/').pop();
      const result = await getAgencyOrders(agencyId);
      return sendJSON(res, 200, result);
    }
    
    // Get orders by agency name (for demo)
    if (url === '/api/orders/agency-by-name' && method === 'POST') {
      const result = await getAgencyOrdersByName(body.agency_name);
      return sendJSON(res, 200, result);
    }
    
    // Get all orders (for agency demo)
    if (url === '/api/orders/all' && method === 'GET') {
      const result = await getAllOrders();
      return sendJSON(res, 200, result);
    }

    // Razorpay payment routes
    if (url === '/api/payments/razorpay/order' && method === 'POST') {
      try {
        ensureRazorpayConfigured();
        if (!body.shop_id) {
          return sendJSON(res, 400, { error: 'shop_id is required' });
        }

        const { total } = await getCartTotal(body.shop_id);
        if (!total || total <= 0) {
          return sendJSON(res, 400, { error: 'Cart is empty' });
        }

        const amount = Math.round(total * 100); // paise
        const currency = process.env.RAZORPAY_CURRENCY || 'INR';
        // Receipt must be max 40 chars - use timestamp only
        const receipt = `order_${Date.now().toString().slice(-10)}`;

        const order = await razorpayClient.orders.create({
          amount,
          currency,
          receipt,
          notes: {
            shop_id: body.shop_id
          }
        });

        return sendJSON(res, 200, {
          id: order.id,
          amount: order.amount,
          currency: order.currency,
          receipt: order.receipt
        });
      } catch (error) {
        console.error('Error creating Razorpay order:', error);
        return sendJSON(res, 500, { error: error.message });
      }
    }

    if (url === '/api/payments/razorpay/verify' && method === 'POST') {
      try {
        ensureRazorpayConfigured();
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
          return sendJSON(res, 400, { error: 'Missing payment verification fields' });
        }

        const expectedSignature = crypto
          .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
          .update(`${razorpay_order_id}|${razorpay_payment_id}`)
          .digest('hex');

        if (expectedSignature !== razorpay_signature) {
          return sendJSON(res, 400, { error: 'Invalid payment signature' });
        }

        return sendJSON(res, 200, { success: true });
      } catch (error) {
        console.error('Error verifying Razorpay payment:', error);
        return sendJSON(res, 500, { error: error.message });
      }
    }

    // ============ VERIFICATION ENDPOINTS ============
    
    // Get all agencies with verification status
    if (url === '/api/verification/agencies' && method === 'GET') {
      console.log('DEBUG: Handling /api/verification/agencies request');
      try {
        console.log('DEBUG: Sending ScanCommand to DynamoDB table:', AGENCY_TABLE);
        const result = await docClient.send(new ScanCommand({ TableName: AGENCY_TABLE }));
        console.log('DEBUG: DynamoDB result received, items count:', result.Items?.length || 0);
        return sendJSON(res, 200, result.Items || []);
      } catch (error) {
        console.error('ERROR fetching agencies:', error);
        console.error('ERROR stack:', error.stack);
        return sendJSON(res, 500, { error: error.message });
      }
    }
    
    // Get all shops with verification status
    if (url === '/api/verification/shops' && method === 'GET') {
      try {
        const result = await docClient.send(new ScanCommand({ TableName: SHOP_TABLE }));
        return sendJSON(res, 200, result.Items || []);
      } catch (error) {
        console.error('Error fetching shops:', error);
        return sendJSON(res, 500, { error: error.message });
      }
    }
    
    // Get verification status by email
    if (url === '/api/verification/status' && method === 'GET') {
      try {
        const type = query.type;
        const email = query.email;
        const table = type === 'agency' ? AGENCY_TABLE : SHOP_TABLE;
        
        const result = await docClient.send(new ScanCommand({
          TableName: table,
          FilterExpression: "email = :email",
          ExpressionAttributeValues: { ":email": email }
        }));
        
        const item = result.Items?.[0];
        if (!item) {
          return sendJSON(res, 404, { error: 'Not found' });
        }
        
        return sendJSON(res, 200, {
          id: item.id,
          verificationStatus: item.verificationStatus || 'pending',
          drugLicenseUrl: item.drugLicenseUrl || '',
          pharmacistCertificateUrl: item.pharmacistCertificateUrl || '',
          panCardUrl: item.panCardUrl || ''
        });
      } catch (error) {
        console.error('Error getting verification status:', error);
        return sendJSON(res, 500, { error: error.message });
      }
    }
    
    // Approve agency/shop
    if (url === '/api/verification/approve' && method === 'POST') {
      try {
        const { type, id, adminEmail } = body;
        const table = type === 'agency' ? AGENCY_TABLE : SHOP_TABLE;
        
        await docClient.send(new UpdateCommand({
          TableName: table,
          Key: { id },
          UpdateExpression: "SET verificationStatus = :status, verifiedAt = :at, verifiedBy = :by",
          ExpressionAttributeValues: {
            ":status": "approved",
            ":at": new Date().toISOString(),
            ":by": adminEmail || "admin"
          }
        }));
        
        return sendJSON(res, 200, { success: true, message: 'Approved successfully' });
      } catch (error) {
        console.error('Error approving:', error);
        return sendJSON(res, 500, { error: error.message });
      }
    }
    
    // Reject agency/shop
    if (url === '/api/verification/reject' && method === 'POST') {
      try {
        const { type, id } = body;
        const table = type === 'agency' ? AGENCY_TABLE : SHOP_TABLE;
        
        await docClient.send(new UpdateCommand({
          TableName: table,
          Key: { id },
          UpdateExpression: "SET verificationStatus = :status",
          ExpressionAttributeValues: { ":status": "rejected" }
        }));
        
        return sendJSON(res, 200, { success: true, message: 'Rejected successfully' });
      } catch (error) {
        console.error('Error rejecting:', error);
        return sendJSON(res, 500, { error: error.message });
      }
    }
    
    // Delete agency
    if (url === '/api/verification/delete-agency' && method === 'POST') {
      try {
        const { id } = body;
        const pool = await getPool();
        
        // Delete all orders related to this agency from RDS
        await pool.execute('DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE agency_id = ?)', [id]);
        await pool.execute('DELETE FROM orders WHERE agency_id = ?', [id]);
        
        // Delete all cart items from this agency
        await pool.execute('DELETE FROM cart_items WHERE agency_id = ?', [id]);
        
        // Delete the agency from DynamoDB
        await docClient.send(new DeleteCommand({
          TableName: AGENCY_TABLE,
          Key: { id }
        }));
        
        console.log(`✅ Deleted agency ${id} and all related data (orders, cart items)`);
        return sendJSON(res, 200, { success: true, message: 'Agency and all related data deleted successfully' });
      } catch (error) {
        console.error('Error deleting agency:', error);
        return sendJSON(res, 500, { error: error.message });
      }
    }
    
    // Delete shop
    if (url === '/api/verification/delete-shop' && method === 'POST') {
      try {
        const { id } = body;
        const pool = await getPool();
        
        // Delete all orders placed by this shop from RDS
        await pool.execute('DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE shop_id = ?)', [id]);
        await pool.execute('DELETE FROM orders WHERE shop_id = ?', [id]);
        
        // Delete cart and cart items for this shop
        const [cartResult] = await pool.execute('SELECT id FROM carts WHERE shop_id = ?', [id]);
        if (cartResult.length > 0) {
          const cartId = cartResult[0].id;
          await pool.execute('DELETE FROM cart_items WHERE cart_id = ?', [cartId]);
          await pool.execute('DELETE FROM carts WHERE id = ?', [cartId]);
        }
        
        // Delete the shop from DynamoDB
        await docClient.send(new DeleteCommand({
          TableName: SHOP_TABLE,
          Key: { id }
        }));
        
        console.log(`✅ Deleted shop ${id} and all related data (orders, cart)`);
        return sendJSON(res, 200, { success: true, message: 'Shop and all related data deleted successfully' });
      } catch (error) {
        console.error('Error deleting shop:', error);
        return sendJSON(res, 500, { error: error.message });
      }
    }
    
    // Update document URLs (also sets verification status to pending for new registrations)
    if (url === '/api/verification/update-docs' && method === 'POST') {
      try {
        const { type, id, drugLicenseUrl, pharmacistCertificateUrl, panCardUrl, setVerificationStatus } = body;
        const table = type === 'agency' ? AGENCY_TABLE : SHOP_TABLE;
        
        const updates = [];
        const values = {};
        
        if (drugLicenseUrl !== undefined) {
          updates.push("drugLicenseUrl = :dlu");
          values[":dlu"] = drugLicenseUrl;
        }
        if (pharmacistCertificateUrl !== undefined) {
          updates.push("pharmacistCertificateUrl = :pcu");
          values[":pcu"] = pharmacistCertificateUrl;
        }
        if (panCardUrl !== undefined) {
          updates.push("panCardUrl = :panUrl");
          values[":panUrl"] = panCardUrl;
        }
        
        // Also set verificationStatus to 'pending' for new registrations
        if (setVerificationStatus) {
          updates.push("verificationStatus = :vs");
          values[":vs"] = "pending";
        }
        
        if (updates.length > 0) {
          await docClient.send(new UpdateCommand({
            TableName: table,
            Key: { id },
            UpdateExpression: `SET ${updates.join(", ")}`,
            ExpressionAttributeValues: values
          }));
        }
        
        return sendJSON(res, 200, { success: true });
      } catch (error) {
        console.error('Error updating docs:', error);
        return sendJSON(res, 500, { error: error.message });
      }
    }
    
    // ============ END VERIFICATION ENDPOINTS ============
    
    if (url.match(/^\/api\/orders\/\d+\/status$/) && method === 'PUT') {
      const orderId = parseInt(url.split('/')[3]);
      const result = await updateOrderStatus(orderId, body.status);
      return sendJSON(res, 200, result);
    }
    
    if (url.match(/^\/api\/orders\/\d+$/) && method === 'GET') {
      const orderId = parseInt(url.split('/').pop());
      const result = await getOrder(orderId);
      return sendJSON(res, 200, result);
    }
    
    // Health check endpoint
    if (url === '/api/health' && method === 'GET') {
      try {
        const pool = await getPool();
        await pool.execute('SELECT 1');
        return sendJSON(res, 200, { status: 'healthy', database: 'connected' });
      } catch (dbError) {
        return sendJSON(res, 200, { status: 'unhealthy', database: 'disconnected', error: dbError.message });
      }
    }
    
    sendJSON(res, 404, { message: 'Not found' });
    
  } catch (error) {
    console.error('Error:', error);
    sendJSON(res, 500, { message: error.message, stack: error.stack });
  }
});

// Start server
async function start() {
  try {
    await initDatabase();
    server.listen(PORT, () => {
      console.log(`\n🚀 RDS API Server running at http://localhost:${PORT}`);
      console.log(`\n📍 Endpoints:`);
      console.log(`   GET    /api/cart/:shopId       - Get cart`);
      console.log(`   POST   /api/cart/add           - Add item to cart`);
      console.log(`   PUT    /api/cart/update        - Update cart item`);
      console.log(`   DELETE /api/cart/remove        - Remove from cart`);
      console.log(`   DELETE /api/cart/:shopId       - Clear cart`);
      console.log(`   POST   /api/orders/create-from-cart - Create orders`);
      console.log(`   GET    /api/orders/shop/:id    - Get shop orders`);
      console.log(`   GET    /api/orders/agency/:id  - Get agency orders`);
      console.log(`   PUT    /api/orders/:id/status  - Update order status\n`);
      console.log(`   POST   /api/payments/razorpay/order  - Create payment order`);
      console.log(`   POST   /api/payments/razorpay/verify - Verify payment signature\n`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Handle uncaught errors to prevent crashes
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err.message);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

start();
