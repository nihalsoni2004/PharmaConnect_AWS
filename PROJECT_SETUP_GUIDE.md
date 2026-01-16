# PharmaConnect - Project Setup & Implementation Guide

## Project Overview
PharmaConnect is a B2B pharmaceutical distribution platform connecting medicine agencies with retail pharmacies.

- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS + shadcn/ui
- **Backend**: AWS Amplify (Cognito, AppSync, S3, DynamoDB) + AWS RDS MySQL
- **Database**: MySQL 8.0 on AWS RDS (for RDBMS subject)

---

## AWS Configuration

### IAM User
- **User**: `admin-nikhil`
- **Region**: `ap-south-1` (Mumbai)

### RDS MySQL Database
- **Host**: `pharmaconnect-db.c9gym2mscmif.ap-south-1.rds.amazonaws.com`
- **Port**: `3306`
- **Database**: `pharmaconnect`
- **Username**: `admin`
- **Password**: `PharmaConnect2025!`

---

## Database Schema (RDS MySQL)

### Tables Created:

#### 1. `carts`
```sql
CREATE TABLE carts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  shop_id VARCHAR(255) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### 2. `cart_items`
```sql
CREATE TABLE cart_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cart_id INT NOT NULL,
  medicine_id VARCHAR(255) NOT NULL,
  medicine_name VARCHAR(255) NOT NULL,
  brand_name VARCHAR(255),
  variant VARCHAR(255),
  quantity INT NOT NULL DEFAULT 1,
  price DECIMAL(10, 2) NOT NULL,
  agency_id VARCHAR(255) NOT NULL,
  agency_name VARCHAR(255) NOT NULL,
  image_url TEXT,
  FOREIGN KEY (cart_id) REFERENCES carts(id) ON DELETE CASCADE
);
```

#### 3. `orders`
```sql
CREATE TABLE orders (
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
  order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 4. `order_items`
```sql
CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  medicine_id VARCHAR(255) NOT NULL,
  medicine_name VARCHAR(255) NOT NULL,
  brand_name VARCHAR(255),
  variant VARCHAR(255),
  quantity INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);
```

---

## How to Run the Project

### Terminal 1 - Start RDS API Server
```powershell
cd "F:\Cloud computing\pharma-connect-vue-main\lambda"
node server.js
```
Server runs on: `http://localhost:3001`

### Terminal 2 - Start Vite Dev Server
```powershell
cd "F:\Cloud computing\pharma-connect-vue-main"
npm run dev
```
App runs on: `http://localhost:8080`

---

## Useful MySQL Commands

### Connect to Database
```bash
mysql -h pharmaconnect-db.c9gym2mscmif.ap-south-1.rds.amazonaws.com -u admin -pPharmaConnect2025!
```

### Basic Queries
```sql
USE pharmaconnect;

-- View all tables
SHOW TABLES;

-- View table structure
DESCRIBE orders;

-- View all orders
SELECT id, shop_name, agency_name, total_amount, status FROM orders;

-- View orders by agency
SELECT * FROM orders WHERE agency_name = 'RV';

-- View order items
SELECT oi.order_id, oi.medicine_name, oi.quantity, oi.price 
FROM order_items oi;

-- Total revenue by agency
SELECT agency_name, SUM(total_amount) as revenue 
FROM orders WHERE status != 'CANCELLED' 
GROUP BY agency_name;
```

---

## Features Implemented

### 1. Cart System (RDS)
- Cart items stored in MySQL
- Items grouped by agency
- Order summary with totals

### 2. Order Management (RDS)
- Orders created per agency when cart is placed
- Order status tracking (PENDING → CONFIRMED → SHIPPED → DELIVERED)
- Separate orders for each agency in cart

### 3. Agency Order Filtering
- Each agency only sees their own orders
- Filtered by `agency_name` from localStorage profile
- Real-time status updates

### 4. Image Display
- Medicine images stored in S3
- URLs resolved using `getPublicUrl()` from storage service
- Fixed in Browse Medicines tab

---

## Key Files Modified

| File | Purpose |
|------|---------|
| `lambda/server.js` | Local RDS API server with MySQL connection |
| `src/Services/rdsService.ts` | Frontend API calls to RDS server |
| `src/contexts/CartContext.tsx` | Cart state management with RDS sync |
| `src/pages/shop/Cart.tsx` | Cart UI with agency grouping |
| `src/pages/shop/ShopOrders.tsx` | Retailer order history |
| `src/pages/agency/AgencyOrders.tsx` | Agency order management |
| `src/pages/shop/BrowseMedicines.tsx` | Browse medicines with images |
| `src/components/ProductCard.tsx` | Medicine card with image display |

---

## Environment Variables

File: `.env.local`
```
VITE_RDS_API_URL=http://localhost:3001/api
```

---

## Project Structure
```
pharma-connect-vue-main/
├── lambda/
│   ├── server.js          # RDS API server
│   └── package.json
├── src/
│   ├── components/        # UI components
│   ├── contexts/          # React contexts (Cart)
│   ├── pages/
│   │   ├── agency/        # Agency pages
│   │   └── shop/          # Retailer pages
│   ├── Services/
│   │   ├── amplifyService.ts
│   │   ├── rdsService.ts  # RDS API calls
│   │   └── storage.ts     # S3 storage
│   └── ...
├── amplify/               # AWS Amplify config
├── database/
│   └── schema.sql         # DB schema
└── package.json
```

---

## Technologies Used

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui
- **Authentication**: AWS Cognito
- **API**: AWS AppSync (GraphQL), Local Node.js REST API
- **Storage**: AWS S3
- **Database**: 
  - AWS DynamoDB (existing - for users, medicines)
  - AWS RDS MySQL (new - for carts, orders)

---

## Created By
This project was set up with GitHub Copilot assistance on November 30, 2025.
