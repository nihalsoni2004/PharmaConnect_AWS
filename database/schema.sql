-- =====================================================
-- PharmaConnect Database Schema for AWS RDS MySQL
-- =====================================================
-- 
-- Database: pharmaconnect
-- Tables: carts, cart_items, orders, order_items
-- 
-- This schema demonstrates RDBMS concepts:
-- - Primary Keys and Auto Increment
-- - Foreign Keys with CASCADE delete
-- - Indexes for query optimization
-- - ENUM types for status values
-- - Timestamps with auto-update
-- - Relationships (One-to-Many)
-- =====================================================

-- Create database
CREATE DATABASE IF NOT EXISTS pharmaconnect;
USE pharmaconnect;

-- =====================================================
-- Table: carts
-- Purpose: Store cart header for each shop (one cart per shop)
-- Relationship: One Shop -> One Cart -> Many Cart Items
-- =====================================================
CREATE TABLE IF NOT EXISTS carts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    shop_id VARCHAR(255) NOT NULL UNIQUE,          -- Cognito User ID of the shop
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Index for faster lookups by shop_id
    INDEX idx_shop_id (shop_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Table: cart_items
-- Purpose: Store individual items in each cart
-- Relationship: Many Cart Items -> One Cart (Foreign Key)
-- =====================================================
CREATE TABLE IF NOT EXISTS cart_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cart_id INT NOT NULL,                          -- FK to carts table
    medicine_id VARCHAR(255) NOT NULL,             -- AppSync Medicine ID
    medicine_name VARCHAR(255) NOT NULL,
    brand_name VARCHAR(255) NOT NULL,
    variant VARCHAR(255),                          -- e.g., "Strip of 10", "Bottle 200ml"
    quantity INT NOT NULL DEFAULT 1,
    price DECIMAL(10, 2) NOT NULL,                 -- Price per unit
    agency_id VARCHAR(255) NOT NULL,               -- Agency/Supplier ID
    agency_name VARCHAR(255) NOT NULL,
    image_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign Key constraint with CASCADE delete
    CONSTRAINT fk_cart_items_cart
        FOREIGN KEY (cart_id) REFERENCES carts(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Indexes for query optimization
    INDEX idx_cart_id (cart_id),
    INDEX idx_agency_id (agency_id),
    INDEX idx_medicine_id (medicine_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Table: orders
-- Purpose: Store order header - separate order for each agency
-- Relationship: One Order -> Many Order Items
-- =====================================================
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    shop_id VARCHAR(255) NOT NULL,                 -- Cognito User ID of buyer
    shop_name VARCHAR(255) NOT NULL,               -- Shop/Retailer name
    agency_id VARCHAR(255) NOT NULL,               -- Seller agency ID
    agency_name VARCHAR(255) NOT NULL,             -- Seller agency name
    buyer_name VARCHAR(255) NOT NULL,              -- Contact person name
    buyer_phone VARCHAR(20),                       -- Contact phone
    buyer_address TEXT,                            -- Delivery address
    total_amount DECIMAL(10, 2) NOT NULL,          -- Total order value
    status ENUM('PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED') 
           DEFAULT 'PENDING',                      -- Order status
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Indexes for common queries
    INDEX idx_shop_id (shop_id),
    INDEX idx_agency_id (agency_id),
    INDEX idx_status (status),
    INDEX idx_order_date (order_date),
    
    -- Composite index for agency dashboard queries
    INDEX idx_agency_status (agency_id, status),
    INDEX idx_shop_date (shop_id, order_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- Table: order_items
-- Purpose: Store individual items in each order
-- Relationship: Many Order Items -> One Order (Foreign Key)
-- =====================================================
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,                         -- FK to orders table
    medicine_id VARCHAR(255) NOT NULL,
    medicine_name VARCHAR(255) NOT NULL,
    brand_name VARCHAR(255) NOT NULL,
    variant VARCHAR(255),
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,                 -- Price at time of order
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign Key constraint with CASCADE delete
    CONSTRAINT fk_order_items_order
        FOREIGN KEY (order_id) REFERENCES orders(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Index for faster lookups
    INDEX idx_order_id (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- SAMPLE QUERIES FOR RDBMS OPERATIONS
-- =====================================================

-- -----------------------------------------------------
-- 1. JOIN Query: Get cart with all items for a shop
-- -----------------------------------------------------
-- SELECT 
--     c.id AS cart_id,
--     c.shop_id,
--     c.created_at AS cart_created,
--     ci.id AS item_id,
--     ci.medicine_name,
--     ci.brand_name,
--     ci.variant,
--     ci.quantity,
--     ci.price,
--     (ci.quantity * ci.price) AS item_total,
--     ci.agency_name
-- FROM carts c
-- LEFT JOIN cart_items ci ON c.id = ci.cart_id
-- WHERE c.shop_id = 'your_shop_id'
-- ORDER BY ci.agency_name, ci.medicine_name;

-- -----------------------------------------------------
-- 2. GROUP BY: Cart summary by agency
-- -----------------------------------------------------
-- SELECT 
--     ci.agency_id,
--     ci.agency_name,
--     COUNT(*) AS item_count,
--     SUM(ci.quantity) AS total_units,
--     SUM(ci.quantity * ci.price) AS subtotal
-- FROM carts c
-- JOIN cart_items ci ON c.id = ci.cart_id
-- WHERE c.shop_id = 'your_shop_id'
-- GROUP BY ci.agency_id, ci.agency_name;

-- -----------------------------------------------------
-- 3. JOIN with Aggregation: Shop orders with item count
-- -----------------------------------------------------
-- SELECT 
--     o.id AS order_id,
--     o.agency_name,
--     o.total_amount,
--     o.status,
--     o.order_date,
--     COUNT(oi.id) AS item_count,
--     SUM(oi.quantity) AS total_units
-- FROM orders o
-- LEFT JOIN order_items oi ON o.id = oi.order_id
-- WHERE o.shop_id = 'your_shop_id'
-- GROUP BY o.id
-- ORDER BY o.order_date DESC;

-- -----------------------------------------------------
-- 4. Agency Dashboard: Orders received with details
-- -----------------------------------------------------
-- SELECT 
--     o.id AS order_id,
--     o.shop_name,
--     o.buyer_name,
--     o.buyer_phone,
--     o.total_amount,
--     o.status,
--     o.order_date,
--     GROUP_CONCAT(
--         CONCAT(oi.medicine_name, ' (', oi.quantity, ')')
--         SEPARATOR ', '
--     ) AS items_summary
-- FROM orders o
-- LEFT JOIN order_items oi ON o.id = oi.order_id
-- WHERE o.agency_id = 'your_agency_id'
-- GROUP BY o.id
-- ORDER BY 
--     CASE o.status 
--         WHEN 'PENDING' THEN 1 
--         WHEN 'CONFIRMED' THEN 2 
--         WHEN 'SHIPPED' THEN 3 
--         ELSE 4 
--     END,
--     o.order_date DESC;

-- -----------------------------------------------------
-- 5. Analytics: Agency revenue report
-- -----------------------------------------------------
-- SELECT 
--     DATE(order_date) AS order_date,
--     COUNT(DISTINCT id) AS total_orders,
--     SUM(total_amount) AS daily_revenue,
--     AVG(total_amount) AS avg_order_value
-- FROM orders
-- WHERE agency_id = 'your_agency_id' 
--   AND status NOT IN ('CANCELLED')
--   AND order_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
-- GROUP BY DATE(order_date)
-- ORDER BY order_date DESC;

-- -----------------------------------------------------
-- 6. Subquery: Orders with items (nested result)
-- -----------------------------------------------------
-- SELECT 
--     o.*,
--     (SELECT JSON_ARRAYAGG(
--         JSON_OBJECT(
--             'id', oi.id,
--             'medicine_name', oi.medicine_name,
--             'quantity', oi.quantity,
--             'price', oi.price
--         )
--     ) FROM order_items oi WHERE oi.order_id = o.id) AS items
-- FROM orders o
-- WHERE o.agency_id = 'your_agency_id'
-- ORDER BY o.order_date DESC;

-- =====================================================
-- VIEWS FOR COMMON QUERIES
-- =====================================================

-- View: Order summary for shops
CREATE OR REPLACE VIEW v_shop_order_summary AS
SELECT 
    o.shop_id,
    o.shop_name,
    COUNT(DISTINCT o.id) AS total_orders,
    SUM(o.total_amount) AS total_spent,
    COUNT(DISTINCT o.agency_id) AS agencies_ordered_from,
    MAX(o.order_date) AS last_order_date
FROM orders o
WHERE o.status != 'CANCELLED'
GROUP BY o.shop_id, o.shop_name;

-- View: Order summary for agencies
CREATE OR REPLACE VIEW v_agency_order_summary AS
SELECT 
    o.agency_id,
    o.agency_name,
    COUNT(DISTINCT o.id) AS total_orders,
    SUM(o.total_amount) AS total_revenue,
    COUNT(DISTINCT o.shop_id) AS unique_customers,
    SUM(CASE WHEN o.status = 'PENDING' THEN 1 ELSE 0 END) AS pending_orders,
    MAX(o.order_date) AS last_order_date
FROM orders o
WHERE o.status != 'CANCELLED'
GROUP BY o.agency_id, o.agency_name;

-- =====================================================
-- STORED PROCEDURE: Create order from cart
-- =====================================================
DELIMITER //

CREATE PROCEDURE sp_create_order_from_cart(
    IN p_shop_id VARCHAR(255),
    IN p_shop_name VARCHAR(255),
    IN p_buyer_name VARCHAR(255),
    IN p_buyer_phone VARCHAR(20),
    IN p_buyer_address TEXT
)
BEGIN
    DECLARE v_cart_id INT;
    DECLARE v_done INT DEFAULT FALSE;
    DECLARE v_agency_id VARCHAR(255);
    DECLARE v_agency_name VARCHAR(255);
    DECLARE v_total DECIMAL(10,2);
    DECLARE v_order_id INT;
    
    -- Cursor to iterate through agencies in cart
    DECLARE agency_cursor CURSOR FOR
        SELECT 
            ci.agency_id, 
            ci.agency_name,
            SUM(ci.quantity * ci.price) AS total
        FROM carts c
        JOIN cart_items ci ON c.id = ci.cart_id
        WHERE c.shop_id = p_shop_id
        GROUP BY ci.agency_id, ci.agency_name;
    
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = TRUE;
    
    -- Get cart ID
    SELECT id INTO v_cart_id FROM carts WHERE shop_id = p_shop_id;
    
    IF v_cart_id IS NULL THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Cart not found';
    END IF;
    
    -- Start transaction
    START TRANSACTION;
    
    -- Open cursor and iterate through agencies
    OPEN agency_cursor;
    
    agency_loop: LOOP
        FETCH agency_cursor INTO v_agency_id, v_agency_name, v_total;
        IF v_done THEN
            LEAVE agency_loop;
        END IF;
        
        -- Create order for this agency
        INSERT INTO orders (shop_id, shop_name, agency_id, agency_name, buyer_name, buyer_phone, buyer_address, total_amount, status)
        VALUES (p_shop_id, p_shop_name, v_agency_id, v_agency_name, p_buyer_name, p_buyer_phone, p_buyer_address, v_total, 'PENDING');
        
        SET v_order_id = LAST_INSERT_ID();
        
        -- Copy items from cart to order
        INSERT INTO order_items (order_id, medicine_id, medicine_name, brand_name, variant, quantity, price)
        SELECT v_order_id, ci.medicine_id, ci.medicine_name, ci.brand_name, ci.variant, ci.quantity, ci.price
        FROM cart_items ci
        WHERE ci.cart_id = v_cart_id AND ci.agency_id = v_agency_id;
    END LOOP;
    
    CLOSE agency_cursor;
    
    -- Clear cart
    DELETE FROM cart_items WHERE cart_id = v_cart_id;
    
    COMMIT;
    
    -- Return success
    SELECT 'Orders created successfully' AS message;
END //

DELIMITER ;

-- =====================================================
-- TRIGGER: Update order timestamp on status change
-- =====================================================
DELIMITER //

CREATE TRIGGER tr_order_status_update
BEFORE UPDATE ON orders
FOR EACH ROW
BEGIN
    IF NEW.status != OLD.status THEN
        SET NEW.updated_at = CURRENT_TIMESTAMP;
    END IF;
END //

DELIMITER ;

-- =====================================================
-- Sample data for testing (optional)
-- =====================================================
-- INSERT INTO carts (shop_id) VALUES ('test-shop-001');
-- 
-- INSERT INTO cart_items (cart_id, medicine_id, medicine_name, brand_name, variant, quantity, price, agency_id, agency_name)
-- VALUES 
--     (1, 'med-001', 'Paracetamol 500mg', 'Crocin', '10 Tablets', 2, 40.00, 'agency-001', 'MediCare Supplies'),
--     (1, 'med-002', 'Cetirizine 10mg', 'Zyrtec', '10 Tablets', 1, 65.00, 'agency-002', 'HealthPlus Distributors');
