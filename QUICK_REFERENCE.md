# 🚀 Quick Reference Guide - Backend API

## 🎯 Quick Start

### 1. Start Server
```bash
cd c:\Users\momen\Downloads\fashion-store-api
npm start
```

### 2. Check Health
```bash
curl http://localhost:3000/api/health
```

---

## 📌 Common API Calls

### Authentication

#### Register
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "fullName": "John Doe",
    "role": "customer"
  }'
```

#### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

**Response (save token):**
```json
{
  "success": true,
  "user": { "id": 1, "email": "user@example.com", "role": "customer" },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### Products

#### Get All Products (with filter)
```bash
# Basic
curl http://localhost:3000/api/products

# With filters
curl http://localhost:3000/api/products?search=shirt&categoryId=1&sort=price_low&limit=20&offset=0
```

#### Get Single Product
```bash
curl http://localhost:3000/api/products/1
```

#### Top Selling Products
```bash
curl http://localhost:3000/api/products/trending/topselling?limit=10
```

#### Create Product (Admin)
```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "name": "Classic T-Shirt",
    "description": "High quality cotton t-shirt",
    "categoryId": 1,
    "price": 299,
    "originalPrice": 499,
    "emoji": "👕",
    "sizes": ["S", "M", "L", "XL"],
    "colors": ["ดำ", "ขาว", "แดง"],
    "sku": "TSHIRT-001",
    "stock": 100
  }'
```

---

### Orders

#### Create Order
```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "customerName": "John Doe",
    "phone": "0812345678",
    "address": "123 Main St",
    "city": "Bangkok",
    "postalCode": "10110",
    "items": [
      {
        "productId": 1,
        "name": "T-Shirt",
        "price": 299,
        "quantity": 2,
        "size": "M",
        "color": "ดำ"
      }
    ],
    "totalPrice": 598,
    "shippingFee": 60,
    "customerEmail": "john@example.com"
  }'
```

#### Get Orders
```bash
# My orders
curl http://localhost:3000/api/orders \
  -H "Authorization: Bearer TOKEN"

# With status filter
curl "http://localhost:3000/api/orders?status=confirmed" \
  -H "Authorization: Bearer TOKEN"
```

#### Get Order Details
```bash
curl http://localhost:3000/api/orders/ORDER_ID \
  -H "Authorization: Bearer TOKEN"
```

#### Update Payment Status
```bash
curl -X PUT http://localhost:3000/api/orders/ORDER_ID/payment \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "paymentStatus": "confirmed",
    "paymentMethod": "bank_transfer"
  }'
```

---

### Admin Only

#### Get All Orders (Admin)
```bash
curl http://localhost:3000/api/admin/orders \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

#### Update Order Status (Admin)
```bash
curl -X PUT http://localhost:3000/api/admin/orders/ORDER_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{
    "paymentStatus": "confirmed",
    "deliveryStatus": "shipped",
    "trackingNumber": "TH123456789"
  }'
```

#### Dashboard
```bash
curl http://localhost:3000/api/admin/dashboard \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

#### Analytics
```bash
# Revenue
curl "http://localhost:3000/api/analytics/revenue?months=12" \
  -H "Authorization: Bearer ADMIN_TOKEN"

# Products
curl http://localhost:3000/api/analytics/products \
  -H "Authorization: Bearer ADMIN_TOKEN"

# Activity Log
curl http://localhost:3000/api/analytics/activity \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

---

### Reviews

#### Get Product Reviews
```bash
curl "http://localhost:3000/api/reviews/product/1?limit=10&offset=0"
```

#### Post Review
```bash
curl -X POST http://localhost:3000/api/reviews \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "productId": 1,
    "orderId": "ORDER_ID",
    "rating": 5,
    "comment": "Great product!"
  }'
```

#### Get My Reviews
```bash
curl http://localhost:3000/api/reviews/my \
  -H "Authorization: Bearer TOKEN"
```

---

### Wishlist

#### Get Wishlist
```bash
curl http://localhost:3000/api/wishlist \
  -H "Authorization: Bearer TOKEN"
```

#### Add to Wishlist
```bash
curl -X POST http://localhost:3000/api/wishlist \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "productId": 1
  }'
```

#### Remove from Wishlist
```bash
curl -X DELETE http://localhost:3000/api/wishlist/1 \
  -H "Authorization: Bearer TOKEN"
```

---

### Categories

#### Get All Categories
```bash
curl http://localhost:3000/api/categories
```

#### Get Category Details
```bash
curl http://localhost:3000/api/categories/1
```

#### Create Category (Admin)
```bash
curl -X POST http://localhost:3000/api/categories \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{
    "name": "Men",
    "description": "Mens clothing",
    "icon": "👨"
  }'
```

---

## 🔐 How to Get Token

### For Customer
```bash
# 1. Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"123456","fullName":"Test"}'

# 2. Login (get token)
TOKEN=$(curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"123456"}' \
  | jq '.token')

# 3. Use in requests
curl http://localhost:3000/api/orders -H "Authorization: Bearer $TOKEN"
```

### For Admin
```bash
# 1. Register with role=admin
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"123456","fullName":"Admin","role":"admin"}'

# 2. Login to get token
TOKEN=$(curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"123456"}' \
  | jq '.token')

# 3. Access admin endpoints
curl http://localhost:3000/api/admin/dashboard -H "Authorization: Bearer $TOKEN"
```

---

## 📊 Model Methods Reference

### Product Methods
```javascript
Product.create(productData)           // Create
Product.getById(id)                   // Get one
Product.getAll(filters)               // Get list
Product.update(id, data)              // Update
Product.delete(id)                    // Delete
Product.getTopSellingProducts(limit)  // Analytics
Product.getLowStockProducts(threshold) // Inventory
```

### Order Methods
```javascript
Order.create(orderId, orderData)      // Create
Order.getById(orderId)                // Get one
Order.getByUserId(userId, filters)    // User orders
Order.getAll(filters)                 // All orders
Order.updatePaymentStatus(id, status) // Update payment
Order.updateDeliveryStatus(id, status) // Update delivery
Order.getDashboardStats()             // Dashboard
Order.getMonthlyRevenue(months)       // Revenue
```

### Review Methods
```javascript
Review.create(reviewData)             // Create
Review.getByProductId(id)             // Product reviews
Review.getByUserId(id)                // User reviews
Review.update(id, data)               // Update
Review.delete(id)                     // Delete
Review.getProductRating(id)           // Rating stats
```

---

## 🛠️ Debug Commands

### Check Server Status
```bash
curl http://localhost:3000/api/status
```

### Check Database Tables
```bash
sqlite3 fashion_store.db ".tables"
```

### Check User Exists
```bash
sqlite3 fashion_store.db "SELECT id, email, role FROM users WHERE email='test@test.com';"
```

### Check Orders
```bash
sqlite3 fashion_store.db "SELECT id, customerName, totalPrice, paymentStatus FROM orders LIMIT 10;"
```

---

## 📝 Response Format

### Success (200)
```json
{
  "success": true,
  "data": { ...object... },
  "message": "Operation successful"
}
```

### Created (201)
```json
{
  "success": true,
  "data": { ...new_object... },
  "message": "Created successfully"
}
```

### Error (400/401/404/500)
```json
{
  "error": "Error message",
  "details": "Additional details" (optional)
}
```

---

## 🔑 HTTP Headers

### Required Headers
```
Content-Type: application/json
Authorization: Bearer <TOKEN>
```

### Optional Headers
```
Accept: application/json
User-Agent: Custom-App/1.0
```

---

## 📋 Useful Query Strings

### Pagination
```
?limit=20&offset=0
?limit=50&offset=50
```

### Filtering
```
?categoryId=1&status=confirmed
?search=shirt&minPrice=100&maxPrice=500
```

### Sorting
```
?sort=price_low
?sort=price_high
?sort=newest
?sort=name
```

### Combined
```
?search=shirt&categoryId=1&sort=price_low&limit=20&offset=0
```

---

## 🚨 Common Errors

### 401 Unauthorized
```json
{"error": "ต้องระบุ Token"}
{"error": "Token ไม่ถูกต้อง"}
```
**Fix:** Add Authorization header

### 403 Forbidden
```json
{"error": "ไม่มีสิทธิ์เข้าถึง"}
```
**Fix:** Use admin account for admin endpoints

### 404 Not Found
```json
{"error": "ไม่พบสินค้า"}
```
**Fix:** Check resource ID

### 400 Bad Request
```json
{"error": "ข้อมูลไม่ครบถ้วน"}
```
**Fix:** Check required fields

---

## 💡 Tips & Tricks

1. **Save token in variable**
   ```bash
   TOKEN="your_token_here"
   curl -H "Authorization: Bearer $TOKEN" ...
   ```

2. **Format JSON response**
   ```bash
   curl http://localhost:3000/api/health | json_pp
   ```

3. **Save response to file**
   ```bash
   curl http://localhost:3000/api/products > products.json
   ```

4. **Add delay between requests**
   ```bash
   curl ... && sleep 1 && curl ...
   ```

---

## 📚 Related Documentation

- `BACKEND_SYSTEM.md` - Comprehensive backend documentation
- `SYSTEM_COMPLETE.md` - System completion report
- `package.json` - Dependencies
- `database.js` - Database schema

---

**Last Updated:** February 28, 2026
**Version:** 2.0.0
