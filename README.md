# Fashion Store API — ระบบจ่ายเงินแฟชั่นสโตร์

ระบบ Backend API ที่บันทึกออร์เดอร์และสถานะการชำระเงิน พร้อมระบบ Authentication จัดการลูกค้าและแอดมิน

## 📋 ฟีเจอร์

✅ **Authentication (Login/Register)** — ลูกค้าและแอดมิน  
✅ **Orders Management** — สร้าง ดู อัปเดตออร์เดอร์  
✅ **Payment Status Tracking** — ติดตามการชำระเงิน  
✅ **Admin Dashboard** — ดูออร์เดอร์และสถิติทั้งหมด  
✅ **Email Notification** — ส่งอีเมลยืนยันออร์เดอร์  
✅ **ฐานข้อมูล SQLite** — เก็บข้อมูลลูกค้าและออร์เดอร์  
✅ **JWT Token** — ความปลอดภัยในการเข้าถึงข้อมูล  

## 🚀 การติดตั้ง

### ขั้นตอนที่ 1: ติดตั้ง Dependencies

```bash
cd fashion-store-api
npm install
```

### ขั้นตอนที่ 2: ตั้งค่า .env (Email)

สร้างไฟล์ `.env` โดยคัดลอกจาก `.env.example`:

```bash
cp .env.example .env
```

แก้ไขผลลัพธ์ด้วยข้อมูล Email Gmail ของคุณ:

```
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
ADMIN_EMAIL=admin@modostore.com
JWT_SECRET=fashion-store-secret-key-2025
PORT=3000
```

> **หมายเหตุ EMAIL_PASS:** ใช้ App Password ของ Gmail ไม่ใช่รหัสผ่านปกติ
> ดู: [Google App Password](https://support.google.com/accounts/answer/185833)

### ขั้นตอนที่ 3: รัน Backend Server

```bash
npm start
```

ตรวจสอบผล:
```
==========================================
Fashion Store API เปิดแล้ว
http://localhost:3000
==========================================
```

### ขั้นตอนที่ 4: เปิดระบบ

**Customer Frontend:** เปิด `fashion-store.html` ในเบราว์เซอร์  
**Admin Dashboard:** เปิด `admin-login.html`

---

## 👥 Scenario ใช้งาน

### การให้บริการลูกค้า

1. **เปิด fashion-store.html** ในเบราว์เซอร์
2. **สมัครสมาชิก / เข้าสู่ระบบ**
3. **เพิ่มสินค้าลงตะกร้า**
4. **กดยืนยันการสั่งซื้อ**
   - ระบบบันทึกออร์เดอร์ลงฐานข้อมูล
   - ส่งอีเมลยืนยันให้ลูกค้า
   - ส่งแจ้งเตือนให้ admin
   - สร้าง Order ID

### Admin Management

1. **เปิด admin-login.html**
2. **เข้าสู่ระบบด้วยบัญชี Admin**
3. **ชมรายการออร์เดอร์ทั้งหมด**
4. **ดูรายละเอียด / อัปเดตสถานะ**

---

## 📡 API Endpoints

### Authentication

#### POST `/api/auth/register`
**ลงทะเบียนผู้ใช้ใหม่**

```json
{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "สมกร ใจดี"
}
```

Response:
```json
{
  "success": true,
  "message": "ลงทะเบียนสำเร็จ"
}
```

---

#### POST `/api/auth/login`
**เข้าสู่ระบบ**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

Response:
```json
{
  "success": true,
  "token": "eyJhbGc...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "fullName": "สมกร ใจดี",
    "role": "customer"
  }
}
```

---

### Orders (Customer)

#### POST `/api/orders` (ต้อง login)
**สร้างออร์เดอร์ใหม่**

Headers:
```
Authorization: Bearer {token}
```

Body:
```json
{
  "customerName": "สมกร ใจดี",
  "phone": "0812345678",
  "address": "123 ถนนสุขุมวิท กรุงเทพฯ",
  "customerEmail": "user@example.com",
  "items": [
    { "name": "เดรสลินิน", "price": 890, "qty": 1 }
  ],
  "totalPrice": 890,
  "shippingFee": 60
}
```

Response:
```json
{
  "success": true,
  "orderId": "a1b2c3d4-e5f6-7890",
  "message": "สร้างออร์เดอร์สำเร็จ",
  "totalAmount": 950,
  "paymentStatus": "pending"
}
```

---

#### GET `/api/orders/:id` (ต้อง login)
**ดึงข้อมูลออร์เดอร์ของตัวเอง**

---

#### PUT `/api/orders/:id/payment` (ต้อง login)
**อัปเดตสถานะการชำระเงิน**

```json
{
  "paymentStatus": "confirmed",
  "paymentMethod": "bank_transfer"
}
```

---

### Orders (Admin Only)

#### GET `/api/admin/orders`
**ดูออร์เดอร์ทั้งหมด**

Headers:
```
Authorization: Bearer {admin_token}
```

---

#### GET `/api/admin/orders/:id`
**ดูรายละเอียดออร์เดอร์**

---

#### PUT `/api/admin/orders/:id/status`
**อัปเดตสถานะออร์เดอร์ (admin)**

```json
{
  "paymentStatus": "completed"
}
```

---

#### GET `/api/admin/dashboard`
**ดึงข้อมูล Dashboard**

Response:
```json
{
  "totalOrders": 45,
  "confirmedOrders": 32,
  "totalRevenue": 150000,
  "recentOrders": [...]
}
```

---

## 💾 Database Schema

### users
```sql
id (INT PK)
email (TEXT UNIQUE)
password (TEXT - bcryptjs hashed)
fullName (TEXT)
phone (TEXT)
role (TEXT: 'customer' | 'admin')
createdAt (DATETIME)
```

### orders
```sql
id (TEXT PK - UUID)
userId (INT FK)
customerName (TEXT)
phone (TEXT)
address (TEXT)
totalPrice (REAL)
shippingFee (REAL)
paymentStatus (TEXT: 'pending'|'confirmed'|'completed'|'failed')
paymentMethod (TEXT)
items (JSON)
createdAt (DATETIME)
updatedAt (DATETIME)
```

### order_items
```sql
id (INT PK)
orderId (TEXT FK)
productName (TEXT)
price (REAL)
quantity (INT)
```

### payment_history
```sql
id (INT PK)
orderId (TEXT FK)
amount (REAL)
paymentMethod (TEXT)
paymentReference (TEXT)
status (TEXT)
createdAt (DATETIME)
```

---

## 🔐 Security

- ✅ Password hashed with bcryptjs
- ✅ JWT tokens for authentication
- ✅ Admin role verification
- ✅ Authorization middleware
- ✅ CORS enabled

---

## 📧 Email Notifications

ระบบส่งอีเมลในกรณีต่อไปนี้:

1. **ยืนยันออร์เดอร์** — เมื่อลูกค้าสั่งซื้อ
2. **สถานะการชำระ** — เมื่ออัปเดตสถานะการชำระ
3. **แจ้งแอดมิน** — เมื่อมีออร์เดอร์ใหม่

---

## 🎯 Demo Account

**Customer:**
- Email: `customer@modo.com`
- Password: `customer123`

**Admin:**
- Email: `admin@modo.com`
- Password: `admin123`

> หมายเหตุ: เขียนอีกครั้งเพื่อลบ demo account ที่เก่า

---

## 📁 Project Structure

```
fashion-store-api/
├── server.js           # Main API server
├── database.js         # SQLite initialization
├── auth.js            # Authentication functions
├── email.js           # Email notification service
├── package.json       # Dependencies
├── .env.example       # Environment variables template
├── admin-login.html   # Admin login page
├── admin-register.html # Admin registration
├── admin-dashboard.html # Admin panel
├── fashion-store.html # Customer frontend (move from Downloads)
└── fashion_store.db   # SQLite database (auto-created)
```

---

## 🚨 Troubleshooting

### Error: "Cannot find module 'sqlite3'"
```bash
npm install
```

### Error: "Email sending failed"
- ตรวจสอบ `.env` มีค่า EMAIL_USER และ EMAIL_PASS ถูกต้อง
- ใช้ App Password ของ Gmail แทนรหัสผ่านปกติ

### Error: "Token expired"
- Token มีอายุ 7 วัน กรุณา login ใหม่

### Admin Dashboard ไม่เข้าถึง
- ตรวจสอบว่าบัญชีมี `role: 'admin'`
- หรือให้ admin อื่นสร้างบัญชี admin ใหม่

---

## 🔄 Next Steps (Optional)

- 🚀 Deploy ขึ้น Heroku / DigitalOcean
- 💳 Integrate OMise/Stripe Payment Gateway
- 📱 React Native Mobile App
- 🔔 Push Notifications
- 📊 Advanced Analytics Dashboard

---

## 📝 License

MIT © 2025 MODO Store

