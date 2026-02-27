# 🎨 Fashion Store API - Backend System v2.0

## 📋 Overview

ระบบหลังบ้าน (Backend System) ที่ประกอบด้วย API ที่ครบครัน พร้อมการจัดการข้อมูล และคุณลักษณะสำหรับการพัฒนาต่อยอด

### ✨ Features

- ✅ **Role-Based Access Control** - ระบบควบคุมการเข้าถึงตามบทบาท (Admin/Customer)
- ✅ **Complete Database Schema** - 11 ตารางฐานข้อมูลสำหรับจัดการข้อมูลต่าง ๆ
- ✅ **RESTful API Endpoints** - 50+ endpoints ที่จัดระเบียบเป็นโมดูล
- ✅ **Activity Logging** - บันทึกกิจกรรมของผู้ใช้และผู้ดูแล
- ✅ **Analytics Dashboard** - ข้อมูลสถิติและวิเคราะห์
- ✅ **Product Management** - ระบบจัดการสินค้าแบบสมบูรณ์
- ✅ **Order Management** - การจัดการออร์เดอร์และสถานะการจัดส่ง
- ✅ **Review System** - ระบบรีวิวและการให้คะแนน
- ✅ **Wishlist** - รายการสินค้าที่บันทึกไว้

---

## 📊 Database Schema

### 1. **users** - ข้อมูลผู้ใช้
```
- id (PRIMARY KEY)
- email (UNIQUE)
- password
- fullName
- phone
- address, city, postalCode
- role (customer/admin)
- isActive
- profilePicture
- createdAt, updatedAt
```

### 2. **products** - ข้อมูลสินค้า
```
- id (PRIMARY KEY)
- name
- description
- categoryId (FK)
- price, originalPrice
- emoji
- sizes (JSON)
- colors (JSON)
- sku
- stock
- isActive
- image
- createdAt, updatedAt
```

### 3. **categories** - หมวดหมู่สินค้า
```
- id (PRIMARY KEY)
- name (UNIQUE)
- description
- icon
- createdAt
```

### 4. **orders** - ออร์เดอร์
```
- id (PRIMARY KEY)
- userId (FK)
- customerName, customerEmail
- phone, address, city, postalCode
- totalPrice, shippingFee, discountAmount, finalTotal
- paymentStatus (pending/confirmed/completed/failed)
- deliveryStatus (pending/shipped/delivered)
- paymentMethod
- trackingNumber
- items (JSON)
- notes
- createdAt, updatedAt
```

### 5. **order_items** - รายการสินค้าในออร์เดอร์
```
- id (PRIMARY KEY)
- orderId (FK)
- productId (FK)
- productName, price, quantity
- size, color
```

### 6. **payment_history** - ประวัติการชำระเงิน
```
- id (PRIMARY KEY)
- orderId (FK)
- amount
- paymentMethod
- paymentReference
- transactionId
- status
- createdAt
```

### 7. **reviews** - รีวิวสินค้า
```
- id (PRIMARY KEY)
- productId (FK)
- userId (FK)
- orderId (FK)
- rating (1-5)
- comment
- helpfulCount
- isVerified
- createdAt
```

### 8. **wishlist** - รายการโปรด
```
- id (PRIMARY KEY)
- userId (FK)
- productId (FK)
- addedAt
```

### 9. **inventory** - การจัดการสต็อก
```
- id (PRIMARY KEY)
- productId (FK) [UNIQUE]
- stock
- reorderLevel
- lastRestocked
- createdAt, updatedAt
```

### 10. **activity_logs** - บันทึกกิจกรรมผู้ใช้
```
- id (PRIMARY KEY)
- userId (FK)
- action
- description
- entityType
- entityId
- ipAddress
- userAgent
- createdAt
```

### 11. **admin_logs** - บันทึกการดำเนินการผู้ดูแล
```
- id (PRIMARY KEY)
- adminId (FK)
- action
- targetType
- targetId
- oldValue, newValue (JSON)
- createdAt
```

### 12. **settings** - การตั้งค่าระบบ
```
- id (PRIMARY KEY)
- key (UNIQUE)
- value
- dataType (string/number/boolean/json)
- description
- updatedAt
```

### 13. **promotions** - โปรโมชั่นและส่วนลด
```
- id (PRIMARY KEY)
- code (UNIQUE)
- description
- discountType
- discountValue
- minPurchase, maxDiscount
- usageLimit, usageCount
- validFrom, validTo
- isActive
- createdAt
```

### 14. **notifications** - การแจ้งเตือน
```
- id (PRIMARY KEY)
- userId (FK)
- type
- title, message
- relatedOrderId
- isRead
- createdAt
```

---

## 🏗️ Folder Structure

```
fashion-store-api/
├── README.md                      # เอกสารประกอบ
├── package.json                   # Dependencies
├── server.js                      # Main server (v2.0)
├── database.js                    # Database initialization
├── auth.js                        # Authentication logic
├── email.js                       # Email service
│
├── models/                        # Database models & queries
│   ├── Product.js                 # Product CRUD & analytics
│   ├── Order.js                   # Order operations
│   ├── Category.js                # Category management
│   ├── Review.js                  # Review system
│   ├── Wishlist.js                # Wishlist operations
│   ├── User.js                    # User management
│   ├── ActivityLog.js             # Activity logging
│   └── Settings.js                # Settings management
│
├── routes/                        # API route modules
│   ├── products.js                # Product endpoints
│   ├── categories.js              # Category endpoints
│   ├── reviews.js                 # Review endpoints
│   ├── wishlist.js                # Wishlist endpoints
│   └── analytics.js               # Analytics endpoints
│
├── fashion_store.db               # SQLite database
├── admin-dashboard.html           # Admin panel
├── admin-login.html               # Admin login
├── admin-register.html            # Admin registration
└── fashion-store.html             # Customer frontend
```

---

## 🔌 API Endpoints

### Authentication
```
POST   /api/auth/register        - สมัครสมาชิก
POST   /api/auth/login           - เข้าสู่ระบบ
```

### Products
```
GET    /api/products             - ดึงรายการสินค้า (filter, search, sort)
GET    /api/products/:id         - ดึงข้อมูลสินค้าตามรหัส
GET    /api/products/trending/topselling - สินค้าขายดี
POST   /api/products             - สร้างสินค้า (admin)
PUT    /api/products/:id         - อัปเดตสินค้า (admin)
DELETE /api/products/:id         - ลบสินค้า (admin)
GET    /api/products/inventory/lowstock - สินค้าเก็บสต็อกน้อย (admin)
```

### Categories
```
GET    /api/categories           - ดึงรายการหมวดหมู่
GET    /api/categories/:id       - ดึงข้อมูลหมวดหมู่
POST   /api/categories           - สร้างหมวดหมู่ (admin)
PUT    /api/categories/:id       - อัปเดตหมวดหมู่ (admin)
DELETE /api/categories/:id       - ลบหมวดหมู่ (admin)
```

### Orders
```
POST   /api/orders               - สร้างออร์เดอร์ (ต้อง login)
GET    /api/orders               - ดึงออร์เดอร์ของผู้ใช้
GET    /api/orders/:id           - ดึงข้อมูลออร์เดอร์
PUT    /api/orders/:id/payment   - อัปเดตสถานะการชำระเงิน
```

### Admin Orders
```
GET    /api/admin/orders         - ดึงออร์เดอร์ทั้งหมด (admin)
GET    /api/admin/orders/:id     - ดูรายละเอียดออร์เดอร์ (admin)
PUT    /api/admin/orders/:id/status - อัปเดตสถานะออร์เดอร์ (admin)
```

### Reviews
```
GET    /api/reviews/product/:productId - ดึงรีวิวสินค้า
GET    /api/reviews/my           - ดึงรีวิวของผู้ใช้
POST   /api/reviews              - สร้างรีวิว
PUT    /api/reviews/:id          - อัปเดตรีวิว
DELETE /api/reviews/:id          - ลบรีวิว
```

### Wishlist
```
GET    /api/wishlist             - ดึงรายการโปรด
POST   /api/wishlist             - เพิ่มสินค้าไปรายการโปรด
DELETE /api/wishlist/:productId  - ลบสินค้าจากรายการโปรด
```

### Analytics
```
GET    /api/analytics/dashboard  - Dashboard statistics (admin)
GET    /api/analytics/revenue    - ข้อมูลรายได้ (admin)
GET    /api/analytics/products   - สถิติสินค้า (admin)
GET    /api/analytics/orders     - สถิติออร์เดอร์ (admin)
GET    /api/analytics/activity   - บันทึกกิจกรรม (admin)
```

### Admin
```
GET    /api/admin/dashboard      - Admin dashboard
```

### System
```
GET    /api/health               - Health check
GET    /api/status               - API status
```

---

## 📦 Models & Methods

### Product Model
```javascript
Product.create(productData)                    // สร้างสินค้า
Product.getById(id)                            // ดึงสินค้าตามรหัส
Product.getAll(filters)                        // ดึงรายการสินค้า
Product.update(id, productData)                // อัปเดตสินค้า
Product.delete(id)                             // ลบสินค้า
Product.getTopSellingProducts(limit)           // สินค้าขายดี
Product.getLowStockProducts(threshold)         // เก็บสต็อกน้อย
```

### Order Model
```javascript
Order.create(orderId, orderData)               // สร้างออร์เดอร์
Order.getById(orderId)                         // ดึงออร์เดอร์
Order.getByUserId(userId, filters)             // ออร์เดอร์ของผู้ใช้
Order.getAll(filters)                          // ออร์เดอร์ทั้งหมด
Order.updatePaymentStatus(orderId, status)    // อัปเดตสถานะ
Order.updateDeliveryStatus(orderId, status)   // อัปเดตการจัดส่ง
Order.getDashboardStats()                      // สถิติ Dashboard
Order.getMonthlyRevenue(months)                // รายได้รายเดือน
```

### Review Model
```javascript
Review.create(reviewData)                      // สร้างรีวิว
Review.getByProductId(productId)               // รีวิวสินค้า
Review.getByUserId(userId)                     // รีวิวของผู้ใช้
Review.update(id, reviewData)                  // อัปเดตรีวิว
Review.delete(id)                              // ลบรีวิว
Review.getProductRating(productId)             // คะแนนเฉลี่ย
```

### Wishlist Model
```javascript
Wishlist.add(userId, productId)                // เพิ่มไปรายการโปรด
Wishlist.getByUserId(userId)                   // ดึงรายการโปรด
Wishlist.exists(userId, productId)             // ตรวจสอบว่ามีอยู่
Wishlist.remove(userId, productId)             // นำออกจากรายการโปรด
```

### ActivityLog Model
```javascript
ActivityLog.logUserActivity(...)               // บันทึกกิจกรรมผู้ใช้
ActivityLog.logAdminAction(...)                // บันทึกการดำเนินการ Admin
ActivityLog.getUserActivity(userId)            // ดึงกิจกรรมผู้ใช้
ActivityLog.getAllAdminActivity()              // ดึงกิจกรรม Admin ทั้งหมด
```

### Category Model
```javascript
Category.create(categoryData)                  // สร้างหมวดหมู่
Category.getById(id)                           // ดึงหมวดหมู่
Category.getAll()                              // ดึงหมวดหมู่ทั้งหมด
Category.update(id, categoryData)              // อัปเดตหมวดหมู่
Category.delete(id)                            // ลบหมวดหมู่
```

### Settings Model
```javascript
Settings.get(key, defaultValue)                // ดึงการตั้งค่า
Settings.set(key, value, type)                 // ตั้งค่า
Settings.getAll()                              // ดึงการตั้งค่าทั้งหมด
Settings.delete(key)                           // ลบการตั้งค่า
Settings.initializeDefaults()                  // ตั้งค่าเริ่มต้น
```

### User Model
```javascript
User.getById(id)                               // ดึงข้อมูลผู้ใช้
User.getByEmail(email)                         // ดึงผู้ใช้ตามอีเมล
User.getAll(filters)                           // ดึงผู้ใช้ทั้งหมด
User.updateProfile(id, profileData)            // อัปเดตโปรไฟล์
User.updateStatus(id, isActive)                // อัปเดตสถานะ
```

---

## 🔐 Authentication

### JWT Token
- ใช้ **JWT (JSON Web Tokens)** สำหรับการรับรองความถูกต้อง
- Token จัดเก็บใน `localStorage` บนหน้าเว็บ
- Token ต้องส่งใน Header: `Authorization: Bearer <token>`

### Middleware
```javascript
authMiddleware         // ตรวจสอบว่าผู้ใช้เข้าสู่ระบบแล้ว
adminMiddleware        // ตรวจสอบว่าเป็น Admin
```

---

## 📊 Data Flow Examples

### สร้างออร์เดอร์
```
1. Frontend → POST /api/orders
2. Server → authMiddleware (ตรวจสอบ JWT)
3. Database → orders table
4. Email → ส่งยืนยันออร์เดอร์
5. ActivityLog → บันทึกกิจกรรม
6. Response → orderId + สถานะ
```

### ค้นหาสินค้า
```
1. Frontend → GET /api/products?search=shirt&sort=price_low
2. Server → Product.getAll(filters)
3. Database → SELECT + WHERE + ORDER BY
4. Response → products array
```

### ดึง Dashboard เพื่อแสดงสถิติ
```
1. Frontend → GET /api/admin/dashboard
2. Server → authMiddleware + adminMiddleware
3. Database → Multiple queries (orders, revenue, users)
4. Aggregation → Calculate statistics
5. Response → dashboard stats
```

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Server
```bash
npm start
# or
node server.js
```

### 3. Access API
```
Base URL: http://localhost:3000
```

### 4. Default Settings Initialized
```
- store_name: "MODO Store"
- shipping_fee: 60
- free_shipping_threshold: 1000
- order_confirmation_email: true
- maintenance_mode: false
- default_currency: "THB"
```

---

## 🔒 Security Features

- ✅ **Password Hashing** - ใช้ bcryptjs
- ✅ **JWT Authentication** - Token-based auth
- ✅ **Role-Based Access** - Admin/Customer control
- ✅ **Error Messages** - ไม่เปิดเผยรายละเอียดระบบ
- ✅ **Activity Logging** - ติดตามสิ่งที่ผู้ใช้ทำ

---

## 📝 Error Handling

### Standard Error Response
```json
{
  "error": "ข้อความข้อผิดพลาด",
  "details": "รายละเอียดเพิ่มเติม" (optional)
}
```

### HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Server Error

---

## 📈 Scalability Features

- ✅ **Pagination** - จำกัดผลลัพธ์ต่อหน้า
- ✅ **Filtering** - กรองข้อมูลตามต้องการ
- ✅ **Sorting** - เรียงข้อมูลตามฟิลด์
- ✅ **Indexing** - ข้อมูลจัดตั้งค่า PRIMARY KEY
- ✅ **Activity Logs** - ติดตามทั้งหมด

---

## 🗂️ Future Enhancements

- [ ] Payment Gateway Integration (Omise, Stripe)
- [ ] Email Templates
- [ ] SMS Notifications
- [ ] Advanced Analytics
- [ ] API Rate Limiting
- [ ] Caching (Redis)
- [ ] File Upload Service
- [ ] Webhook Support
- [ ] Multi-language Support
- [ ] Mobile App API versioning

---

## 📞 Support

สำหรับคำถามหรือปัญหาใด ๆ โปรดติดต่อทีมพัฒนา

---

## 📄 License

© 2026 MODO Store. All rights reserved.
