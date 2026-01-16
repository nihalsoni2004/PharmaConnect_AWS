/**
 * AWS Lambda Handler for PharmaConnect RDS Operations
 * 
 * This Lambda function connects to AWS RDS MySQL and handles:
 * - Cart operations (CRUD)
 * - Order operations (Create, Read, Update Status)
 */

const mysql = require('mysql2/promise');

// Database configuration - will be set via environment variables
const dbConfig = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER || 'admin',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'pharmaconnect',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

let pool = null;

// Initialize connection pool
async function getPool() {
  if (!pool) {
    pool = mysql.createPool(dbConfig);
  }
  return pool;
}

// CORS headers
const headers = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
};

// Response helper
function response(statusCode, body) {
  return {
    statusCode,
    headers,
    body: JSON.stringify(body)
  };
}

// ==================== CART OPERATIONS ====================

async function getCart(shopId) {
  const pool = await getPool();
  
  // Get or create cart
  let [carts] = await pool.execute(
    'SELECT * FROM carts WHERE shop_id = ?',
    [shopId]
  );
  
  let cart;
  if (carts.length === 0) {
    const [result] = await pool.execute(
      'INSERT INTO carts (shop_id) VALUES (?)',
      [shopId]
    );
    cart = { id: result.insertId, shop_id: shopId, items: [] };
  } else {
    cart = carts[0];
    
    // Get cart items
    const [items] = await pool.execute(
      'SELECT * FROM cart_items WHERE cart_id = ?',
      [cart.id]
    );
    cart.items = items;
  }
  
  return cart;
}

async function addToCart(shopId, item) {
  const pool = await getPool();
  
  // Get or create cart
  let cart = await getCart(shopId);
  
  // Check if item already exists (same medicine + variant)
  const [existing] = await pool.execute(
    'SELECT * FROM cart_items WHERE cart_id = ? AND medicine_id = ? AND (variant = ? OR (variant IS NULL AND ? IS NULL))',
    [cart.id, item.medicine_id, item.variant, item.variant]
  );
  
  if (existing.length > 0) {
    // Update quantity
    await pool.execute(
      'UPDATE cart_items SET quantity = quantity + ? WHERE id = ?',
      [item.quantity, existing[0].id]
    );
  } else {
    // Insert new item
    await pool.execute(
      `INSERT INTO cart_items 
       (cart_id, medicine_id, medicine_name, brand_name, variant, quantity, price, agency_id, agency_name, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [cart.id, item.medicine_id, item.medicine_name, item.brand_name, item.variant, 
       item.quantity, item.price, item.agency_id, item.agency_name, item.image_url]
    );
  }
  
  return await getCart(shopId);
}

async function updateCartItem(shopId, itemId, quantity) {
  const pool = await getPool();
  
  if (quantity <= 0) {
    await pool.execute('DELETE FROM cart_items WHERE id = ?', [itemId]);
  } else {
    await pool.execute(
      'UPDATE cart_items SET quantity = ? WHERE id = ?',
      [quantity, itemId]
    );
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

// ==================== ORDER OPERATIONS ====================

async function createOrdersFromCart(shopId, shopName, buyerName, buyerPhone, buyerAddress) {
  const pool = await getPool();
  const cart = await getCart(shopId);
  
  if (!cart.items || cart.items.length === 0) {
    throw new Error('Cart is empty');
  }
  
  // Group items by agency
  const itemsByAgency = {};
  for (const item of cart.items) {
    if (!itemsByAgency[item.agency_id]) {
      itemsByAgency[item.agency_id] = {
        agency_id: item.agency_id,
        agency_name: item.agency_name,
        items: [],
        total: 0
      };
    }
    itemsByAgency[item.agency_id].items.push(item);
    itemsByAgency[item.agency_id].total += item.price * item.quantity;
  }
  
  const orders = [];
  
  // Create separate order for each agency
  for (const agencyId of Object.keys(itemsByAgency)) {
    const agencyData = itemsByAgency[agencyId];
    
    // Insert order
    const [orderResult] = await pool.execute(
      `INSERT INTO orders 
       (shop_id, shop_name, agency_id, agency_name, buyer_name, buyer_phone, buyer_address, total_amount, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PENDING')`,
      [shopId, shopName, agencyData.agency_id, agencyData.agency_name, 
       buyerName, buyerPhone, buyerAddress, agencyData.total]
    );
    
    const orderId = orderResult.insertId;
    
    // Insert order items
    for (const item of agencyData.items) {
      await pool.execute(
        `INSERT INTO order_items 
         (order_id, medicine_id, medicine_name, brand_name, variant, quantity, price)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [orderId, item.medicine_id, item.medicine_name, item.brand_name, 
         item.variant, item.quantity, item.price]
      );
    }
    
    orders.push({
      id: orderId,
      shop_id: shopId,
      shop_name: shopName,
      agency_id: agencyData.agency_id,
      agency_name: agencyData.agency_name,
      total_amount: agencyData.total,
      status: 'PENDING',
      items: agencyData.items
    });
  }
  
  // Clear cart after creating orders
  await clearCart(shopId);
  
  return orders;
}

async function getShopOrders(shopId) {
  const pool = await getPool();
  
  const [orders] = await pool.execute(
    'SELECT * FROM orders WHERE shop_id = ? ORDER BY order_date DESC',
    [shopId]
  );
  
  // Get items for each order
  for (const order of orders) {
    const [items] = await pool.execute(
      'SELECT * FROM order_items WHERE order_id = ?',
      [order.id]
    );
    order.items = items;
  }
  
  return orders;
}

async function getAgencyOrders(agencyId) {
  const pool = await getPool();
  
  const [orders] = await pool.execute(
    'SELECT * FROM orders WHERE agency_id = ? ORDER BY order_date DESC',
    [agencyId]
  );
  
  // Get items for each order
  for (const order of orders) {
    const [items] = await pool.execute(
      'SELECT * FROM order_items WHERE order_id = ?',
      [order.id]
    );
    order.items = items;
  }
  
  return orders;
}

async function getOrder(orderId) {
  const pool = await getPool();
  
  const [orders] = await pool.execute(
    'SELECT * FROM orders WHERE id = ?',
    [orderId]
  );
  
  if (orders.length === 0) {
    throw new Error('Order not found');
  }
  
  const order = orders[0];
  const [items] = await pool.execute(
    'SELECT * FROM order_items WHERE order_id = ?',
    [orderId]
  );
  order.items = items;
  
  return order;
}

async function updateOrderStatus(orderId, status) {
  const pool = await getPool();
  
  await pool.execute(
    'UPDATE orders SET status = ? WHERE id = ?',
    [status, orderId]
  );
  
  return await getOrder(orderId);
}

// ==================== LAMBDA HANDLER ====================

exports.handler = async (event) => {
  // Handle OPTIONS for CORS
  if (event.httpMethod === 'OPTIONS') {
    return response(200, {});
  }
  
  try {
    const path = event.path || event.rawPath;
    const method = event.httpMethod || event.requestContext?.http?.method;
    const body = event.body ? JSON.parse(event.body) : {};
    const pathParams = event.pathParameters || {};
    
    console.log(`${method} ${path}`, body);
    
    // Route handling
    // Cart routes
    if (path.match(/\/api\/cart\/add$/) && method === 'POST') {
      const result = await addToCart(body.shop_id, body.item);
      return response(200, result);
    }
    
    if (path.match(/\/api\/cart\/update$/) && method === 'PUT') {
      const result = await updateCartItem(body.shop_id, body.item_id, body.quantity);
      return response(200, result);
    }
    
    if (path.match(/\/api\/cart\/remove$/) && method === 'DELETE') {
      const result = await removeFromCart(body.shop_id, body.item_id);
      return response(200, result);
    }
    
    if (path.match(/\/api\/cart\/([^/]+)$/) && method === 'GET') {
      const shopId = path.split('/').pop();
      const result = await getCart(shopId);
      return response(200, result);
    }
    
    if (path.match(/\/api\/cart\/([^/]+)$/) && method === 'DELETE') {
      const shopId = path.split('/').pop();
      await clearCart(shopId);
      return response(200, { message: 'Cart cleared' });
    }
    
    if (path.match(/\/api\/cart$/) && method === 'POST') {
      // Save entire cart
      await clearCart(body.shop_id);
      for (const item of body.items) {
        await addToCart(body.shop_id, item);
      }
      const result = await getCart(body.shop_id);
      return response(200, result);
    }
    
    // Order routes
    if (path.match(/\/api\/orders\/create-from-cart$/) && method === 'POST') {
      const result = await createOrdersFromCart(
        body.shop_id, body.shop_name, body.buyer_name, body.buyer_phone, body.buyer_address
      );
      return response(200, result);
    }
    
    if (path.match(/\/api\/orders\/shop\/([^/]+)$/) && method === 'GET') {
      const shopId = path.split('/').pop();
      const result = await getShopOrders(shopId);
      return response(200, result);
    }
    
    if (path.match(/\/api\/orders\/agency\/([^/]+)$/) && method === 'GET') {
      const agencyId = path.split('/').pop();
      const result = await getAgencyOrders(agencyId);
      return response(200, result);
    }
    
    if (path.match(/\/api\/orders\/(\d+)\/status$/) && method === 'PUT') {
      const orderId = parseInt(path.split('/')[3]);
      const result = await updateOrderStatus(orderId, body.status);
      return response(200, result);
    }
    
    if (path.match(/\/api\/orders\/(\d+)$/) && method === 'GET') {
      const orderId = parseInt(path.split('/').pop());
      const result = await getOrder(orderId);
      return response(200, result);
    }
    
    return response(404, { message: 'Not found' });
    
  } catch (error) {
    console.error('Error:', error);
    return response(500, { message: error.message });
  }
};
