/**
 * RDS MySQL Service for PharmaConnect
 * 
 * This service handles all SQL database operations via AWS Lambda API
 * Tables: carts, cart_items, orders, order_items
 */

// API Gateway endpoint - will be updated after Lambda deployment
const API_BASE_URL = import.meta.env.VITE_RDS_API_URL || 'http://localhost:3001/api';

// Types for Cart
export interface CartItem {
  id?: number;
  cart_id?: number;
  medicine_id: string;
  medicine_name: string;
  brand_name: string;
  variant: string | null;
  quantity: number;
  price: number;
  agency_id: string;
  agency_name: string;
  image_url: string | null;
}

export interface Cart {
  id?: number;
  shop_id: string;
  created_at?: string;
  updated_at?: string;
  items?: CartItem[];
}

// Types for Orders
export interface OrderItem {
  id?: number;
  order_id?: number;
  medicine_id: string;
  medicine_name: string;
  brand_name: string;
  variant: string | null;
  quantity: number;
  price: number;
}

export interface Order {
  id?: number;
  shop_id: string;
  shop_name: string;
  agency_id: string;
  agency_name: string;
  buyer_name: string;
  buyer_phone: string | null;
  buyer_address: string | null;
  total_amount: number;
  status: 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  order_date?: string;
  created_at?: string;
  updated_at?: string;
  items?: OrderItem[];
}

// Helper function for API calls
async function apiCall<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

// ==================== CART OPERATIONS ====================

/**
 * Get cart for a shop
 */
export async function getCart(shopId: string): Promise<Cart | null> {
  try {
    return await apiCall<Cart>(`/cart/${shopId}`);
  } catch (error) {
    console.error('Error fetching cart:', error);
    return null;
  }
}

/**
 * Save/Update cart for a shop
 */
export async function saveCart(shopId: string, items: CartItem[]): Promise<Cart> {
  return apiCall<Cart>('/cart', {
    method: 'POST',
    body: JSON.stringify({ shop_id: shopId, items }),
  });
}

/**
 * Add item to cart
 */
export async function addToCart(shopId: string, item: CartItem): Promise<Cart> {
  return apiCall<Cart>('/cart/add', {
    method: 'POST',
    body: JSON.stringify({ shop_id: shopId, item }),
  });
}

/**
 * Update cart item quantity
 */
export async function updateCartItem(shopId: string, itemId: number, quantity: number): Promise<Cart> {
  return apiCall<Cart>('/cart/update', {
    method: 'PUT',
    body: JSON.stringify({ shop_id: shopId, item_id: itemId, quantity }),
  });
}

/**
 * Remove item from cart
 */
export async function removeFromCart(shopId: string, itemId: number): Promise<Cart> {
  return apiCall<Cart>('/cart/remove', {
    method: 'DELETE',
    body: JSON.stringify({ shop_id: shopId, item_id: itemId }),
  });
}

/**
 * Clear cart
 */
export async function clearCart(shopId: string): Promise<void> {
  await apiCall<void>(`/cart/${shopId}`, {
    method: 'DELETE',
  });
}

// ==================== ORDER OPERATIONS ====================

/**
 * Create order(s) from cart - creates separate orders per agency
 */
export async function createOrdersFromCart(
  shopId: string,
  shopName: string,
  buyerName: string,
  buyerPhone?: string,
  buyerAddress?: string
): Promise<Order[]> {
  return apiCall<Order[]>('/orders/create-from-cart', {
    method: 'POST',
    body: JSON.stringify({
      shop_id: shopId,
      shop_name: shopName,
      buyer_name: buyerName,
      buyer_phone: buyerPhone,
      buyer_address: buyerAddress,
    }),
  });
}

/**
 * Get orders for a shop
 */
export async function getShopOrders(shopId: string): Promise<Order[]> {
  return apiCall<Order[]>(`/orders/shop/${shopId}`);
}

/**
 * Get orders for an agency
 */
export async function getAgencyOrders(agencyId: string): Promise<Order[]> {
  return apiCall<Order[]>(`/orders/agency/${agencyId}`);
}

/**
 * Get orders by agency name (for demo - matches dummy data)
 */
export async function getAgencyOrdersByName(agencyName: string): Promise<Order[]> {
  return apiCall<Order[]>('/orders/agency-by-name', {
    method: 'POST',
    body: JSON.stringify({ agency_name: agencyName }),
  });
}

/**
 * Get ALL orders (for agency demo purposes)
 */
export async function getAllOrders(): Promise<Order[]> {
  return apiCall<Order[]>('/orders/all');
}

/**
 * Get single order by ID
 */
export async function getOrder(orderId: number): Promise<Order> {
  return apiCall<Order>(`/orders/${orderId}`);
}

/**
 * Update order status (for agency)
 */
export async function updateOrderStatus(
  orderId: number,
  status: Order['status']
): Promise<Order> {
  return apiCall<Order>(`/orders/${orderId}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  });
}

/**
 * Cancel order
 */
export async function cancelOrder(orderId: number): Promise<Order> {
  return updateOrderStatus(orderId, 'CANCELLED');
}

// ==================== SQL QUERIES (for reference) ====================

/**
 * SQL Schema for the database tables
 * Run these in MySQL to create the tables
 */
export const SQL_SCHEMA = `
-- Create database
CREATE DATABASE IF NOT EXISTS pharmaconnect;
USE pharmaconnect;

-- Carts table (one cart per shop)
CREATE TABLE IF NOT EXISTS carts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    shop_id VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_shop_id (shop_id)
);

-- Cart items table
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
);

-- Orders table (separate order for each agency)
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
    INDEX idx_status (status),
    INDEX idx_order_date (order_date)
);

-- Order items table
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
);

-- Sample queries for RDBMS operations:

-- 1. Get cart with items for a shop (JOIN)
SELECT c.*, ci.*
FROM carts c
LEFT JOIN cart_items ci ON c.id = ci.cart_id
WHERE c.shop_id = 'shop123';

-- 2. Get orders grouped by agency for a shop
SELECT o.*, oi.*
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
WHERE o.shop_id = 'shop123'
ORDER BY o.order_date DESC;

-- 3. Get all orders for an agency (Agency Dashboard)
SELECT o.*, oi.*, 
       (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as item_count
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
WHERE o.agency_id = 'agency123'
ORDER BY o.order_date DESC;

-- 4. Calculate total revenue for an agency
SELECT 
    agency_id,
    agency_name,
    COUNT(DISTINCT id) as total_orders,
    SUM(total_amount) as total_revenue,
    AVG(total_amount) as avg_order_value
FROM orders
WHERE agency_id = 'agency123' AND status != 'CANCELLED'
GROUP BY agency_id, agency_name;

-- 5. Get pending orders count per agency
SELECT agency_id, agency_name, COUNT(*) as pending_orders
FROM orders
WHERE status = 'PENDING'
GROUP BY agency_id, agency_name;
`;
