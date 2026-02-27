const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { v4: uuidv4 } = require('uuid');
const db = require('./database');
const { register, login, authMiddleware, adminMiddleware } = require('./auth');
const { sendOrderConfirmationEmail, sendPaymentStatusEmail, sendAdminNotificationEmail } = require('./email');

// Models
const Order = require('./models/Order');
const Product = require('./models/Product');
const ActivityLog = require('./models/ActivityLog');
const Settings = require('./models/Settings');

// Routes
const productRoutes = require('./routes/products');
const categoryRoutes = require('./routes/categories');
const reviewRoutes = require('./routes/reviews');
const wishlistRoutes = require('./routes/wishlist');
const analyticsRoutes = require('./routes/analytics');

const app = express();
const PORT = 3000;

// ========== MIDDLEWARE ==========
app.use(cors());
app.use(bodyParser.json());

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ========== STATIC FILES ==========
app.use(express.static(__dirname));

// ========== INITIALIZATION ==========
Settings.initializeDefaults().catch(err => console.error('Error initializing settings:', err));

// ========== AUTH ENDPOINTS ==========

/**
 * POST /api/auth/register
 * ลงทะเบียนผู้ใช้ใหม่
 */
app.post('/api/auth/register', (req, res) => {
  const { email, password, fullName, role } = req.body;

  if (!email || !password || !fullName) {
    return res.status(400).json({ error: 'ข้อมูลไม่ครบถ้วน' });
  }

  register(email, password, fullName, role, async (result) => {
    if (result.error) {
      return res.status(400).json(result);
    }

    // Log activity
    if (result.user) {
      await ActivityLog.logUserActivity(result.user.id, 'REGISTER', `ผู้ใช้ลงทะเบียน: ${email}`);
    }

    res.status(201).json(result);
  });
});

/**
 * POST /api/auth/login
 * เข้าสู่ระบบ
 */
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'ต้องระบุอีเมลและรหัสผ่าน' });
  }

  login(email, password, async (result) => {
    if (result.error) {
      return res.status(401).json(result);
    }

    // Log activity
    if (result.user) {
      await ActivityLog.logUserActivity(result.user.id, 'LOGIN', `ผู้ใช้เข้าสู่ระบบ: ${email}`);
    }

    res.json(result);
  });
});

// ========== ORDER ENDPOINTS ==========

/**
 * POST /api/orders
 * สร้างออร์เดอร์ใหม่ (ต้อง login)
 */
app.post('/api/orders', authMiddleware, async (req, res) => {
  try {
    const { customerName, phone, address, city, postalCode, items, totalPrice, shippingFee, discountAmount, customerEmail } = req.body;

    if (!customerName || !phone || !address || !items || items.length === 0) {
      return res.status(400).json({ error: 'ข้อมูลไม่ครบถ้วน' });
    }

    const orderId = uuidv4();

    await Order.create(orderId, {
      userId: req.user.userId,
      customerName,
      customerEmail: customerEmail || req.user.email,
      phone,
      address,
      city,
      postalCode,
      totalPrice,
      shippingFee: shippingFee || 60,
      discountAmount: discountAmount || 0,
      items,
      paymentMethod: 'bank_transfer'
    });

    // บันทึกรายละเอียดสินค้า
    items.forEach(item => {
      db.run(
        `INSERT INTO order_items (orderId, productId, productName, price, quantity, size, color)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [orderId, item.productId, item.name, item.price, item.quantity, item.size, item.color]
      );
    });

    // ส่งอีเมลยืนยัน
    const orderData = {
      id: orderId,
      customerName,
      customerEmail: customerEmail || req.user.email,
      phone,
      address,
      items,
      totalPrice,
      shippingFee: shippingFee || 60,
      createdAt: new Date()
    };

    await sendOrderConfirmationEmail(orderData);
    await sendAdminNotificationEmail(orderData);

    // Log activity
    await ActivityLog.logUserActivity(req.user.userId, 'CREATE_ORDER', `สร้างออร์เดอร์: ${orderId}`, 'order', orderId);

    const finalTotal = totalPrice + (shippingFee || 60) - (discountAmount || 0);

    res.status(201).json({
      success: true,
      orderId: orderId,
      message: 'สร้างออร์เดอร์สำเร็จ',
      totalAmount: finalTotal,
      paymentStatus: 'pending'
    });
  } catch (err) {
    console.error('Error creating order:', err);
    res.status(500).json({ error: 'เกิดข้อผิดพลาดในการสร้างออร์เดอร์' });
  }
});

/**
 * GET /api/orders/:id
 * ดึงข้อมูลออร์เดอร์
 */
app.get('/api/orders/:id', authMiddleware, async (req, res) => {
  try {
    const order = await Order.getById(req.params.id);

    if (!order) {
      return res.status(404).json({ error: 'ไม่พบออร์เดอร์' });
    }

    // Check ownership
    if (order.userId !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'ไม่มีสิทธิ์เข้าถึง' });
    }

    res.json(order);
  } catch (err) {
    console.error('Error fetching order:', err);
    res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
  }
});

/**
 * GET /api/orders
 * ดึงรายการออร์เดอร์ของผู้ใช้
 */
app.get('/api/orders', authMiddleware, async (req, res) => {
  try {
    const { status, limit = 20 } = req.query;

    const orders = await Order.getByUserId(req.user.userId, {
      paymentStatus: status || null,
      limit: Math.min(parseInt(limit), 100)
    });

    res.json(orders);
  } catch (err) {
    console.error('Error fetching orders:', err);
    res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
  }
});

/**
 * PUT /api/orders/:id/payment
 * ยืนยันการชำระเงิน
 */
app.put('/api/orders/:id/payment', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentStatus, paymentMethod } = req.body;

    if (!paymentStatus || !['pending', 'confirmed', 'completed', 'failed'].includes(paymentStatus)) {
      return res.status(400).json({ error: 'สถานะการชำระเงินไม่ถูกต้อง' });
    }

    const order = await Order.getById(id);
    if (!order) {
      return res.status(404).json({ error: 'ไม่พบออร์เดอร์' });
    }

    // Check ownership
    if (order.userId !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'ไม่มีสิทธิ์เข้าถึง' });
    }

    await Order.updatePaymentStatus(id, paymentStatus);

    // ส่งอีเมลแจ้งสถานะ
    if (paymentStatus === 'confirmed') {
      await sendPaymentStatusEmail(order, paymentStatus);
    }

    // Log activity
    await ActivityLog.logUserActivity(req.user.userId, 'UPDATE_PAYMENT', `อัปเดตสถานะการชำระเงิน: ${paymentStatus}`, 'order', id);

    res.json({
      success: true,
      message: 'อัปเดตสถานะการชำระเงินสำเร็จ',
      orderId: id,
      paymentStatus: paymentStatus
    });
  } catch (err) {
    console.error('Error updating payment:', err);
    res.status(500).json({ error: 'เกิดข้อผิดพลาดในการอัปเดต' });
  }
});

// ========== ADMIN ORDER ENDPOINTS ==========

/**
 * GET /api/admin/orders
 * ดึงรายการออร์เดอร์ทั้งหมด (admin only)
 */
app.get('/api/admin/orders', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { status, search, limit = 50, offset = 0 } = req.query;

    const orders = await Order.getAll({
      paymentStatus: status || null,
      search: search || null,
      limit: Math.min(parseInt(limit), 100),
      offset: parseInt(offset)
    });

    res.json(orders);
  } catch (err) {
    console.error('Error fetching admin orders:', err);
    res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
  }
});

/**
 * GET /api/admin/orders/:id
 * ดูรายละเอียดออร์เดอร์ (admin)
 */
app.get('/api/admin/orders/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const order = await Order.getById(req.params.id);

    if (!order) {
      return res.status(404).json({ error: 'ไม่พบออร์เดอร์' });
    }

    res.json(order);
  } catch (err) {
    console.error('Error fetching admin order:', err);
    res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
  }
});

/**
 * PUT /api/admin/orders/:id/status
 * อัปเดตสถานะออร์เดอร์ (admin)
 */
app.put('/api/admin/orders/:id/status', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentStatus, deliveryStatus, trackingNumber } = req.body;

    const order = await Order.getById(id);
    if (!order) {
      return res.status(404).json({ error: 'ไม่พบออร์เดอร์' });
    }

    if (paymentStatus) {
      await Order.updatePaymentStatus(id, paymentStatus);
    }

    if (deliveryStatus) {
      await Order.updateDeliveryStatus(id, deliveryStatus, trackingNumber || null);
    }

    // Log activity
    await ActivityLog.logAdminAction(
      req.user.userId,
      'UPDATE_ORDER_STATUS',
      'order',
      id,
      JSON.stringify({ paymentStatus: order.paymentStatus, deliveryStatus: order.deliveryStatus }),
      JSON.stringify({ paymentStatus, deliveryStatus, trackingNumber })
    );

    res.json({
      success: true,
      message: 'อัปเดตสถานะสำเร็จ',
      orderId: id
    });
  } catch (err) {
    console.error('Error updating order status:', err);
    res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
  }
});

// ========== ROUTE REGISTRATION ==========
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/analytics', analyticsRoutes);

// ========== ADMIN DASHBOARD ==========

/**
 * GET /api/admin/dashboard
 * ข้อมูล dashboard สำหรับ admin
 */
app.get('/api/admin/dashboard', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const stats = await Order.getDashboardStats();
    res.json(stats);
  } catch (err) {
    console.error('Error fetching dashboard:', err);
    res.status(500).json({ error: 'เกิดข้อผิดพลาด' });
  }
});

// ========== HEALTH & STATUS ==========

/**
 * GET /api/health
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'API is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

/**
 * GET /api/status
 * API status with database info
 */
app.get('/api/status', (req, res) => {
  res.json({
    status: 'ok',
    api: 'Fashion Store API v2.0',
    version: '2.0.0',
    database: 'SQLite3',
    port: PORT,
    timestamp: new Date().toISOString()
  });
});

// ========== ERROR HANDLING ==========

/**
 * 404 Not Found
 */
app.use((req, res) => {
  res.status(404).json({
    error: 'ไม่พบตัวเลือกที่ขอ',
    path: req.path,
    method: req.method
  });
});

/**
 * Global Error Handler
 */
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'เกิดข้อผิดพลาดในเซิร์ฟเวอร์',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Internal Server Error'
  });
});

// ========== SERVER START ==========
app.listen(PORT, () => {
  console.log(`
    ╔════════════════════════════════════════╗
    ║   FASHION STORE API v2.0               ║
    ║   Backend System                       ║
    ║   ════════════════════════════════════ ║
    ║   🚀 Server running at:               ║
    ║   http://localhost:${PORT}                  ║
    ║   ════════════════════════════════════ ║
    ║   ✓ Database: SQLite3                 ║
    ║   ✓ Models: 8 entities                ║
    ║   ✓ Routes: 5 API modules             ║
    ║   ✓ Auth: JWT + Role-based           ║
    ║   ════════════════════════════════════ ║
    ║   Endpoints:                           ║
    ║   - /api/auth/* (Authentication)      ║
    ║   - /api/products/* (Product CRUD)    ║
    ║   - /api/categories/* (Category CRUD) ║
    ║   - /api/orders/* (Order Management)  ║
    ║   - /api/reviews/* (Reviews)          ║
    ║   - /api/wishlist/* (Wishlist)        ║
    ║   - /api/analytics/* (Analytics)      ║
    ║   - /api/admin/* (Admin Panel)        ║
    ╚════════════════════════════════════════╝
  `);
});
