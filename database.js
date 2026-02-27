const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, 'fashion_store.db');

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Database connection error:', err);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

function initializeDatabase() {
  db.serialize(() => {
    // ========== USERS TABLE ==========
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        fullName TEXT NOT NULL,
        phone TEXT,
        address TEXT,
        city TEXT,
        postalCode TEXT,
        role TEXT DEFAULT 'customer',
        isActive BOOLEAN DEFAULT 1,
        profilePicture TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) console.error('Error creating users table:', err);
      else console.log('✓ Users table initialized');
    });

    // ========== PRODUCTS TABLE ==========
    db.run(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        categoryId INTEGER,
        price REAL NOT NULL,
        originalPrice REAL,
        emoji TEXT,
        sizes TEXT,
        colors TEXT,
        sku TEXT UNIQUE,
        stock INTEGER DEFAULT 0,
        isActive BOOLEAN DEFAULT 1,
        image TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(categoryId) REFERENCES categories(id)
      )
    `, (err) => {
      if (err) console.error('Error creating products table:', err);
      else console.log('✓ Products table initialized');
    });

    // ========== CATEGORIES TABLE ==========
    db.run(`
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        description TEXT,
        icon TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) console.error('Error creating categories table:', err);
      else console.log('✓ Categories table initialized');
    });

    // ========== ORDERS TABLE ==========
    db.run(`
      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        userId INTEGER,
        customerName TEXT NOT NULL,
        customerEmail TEXT,
        phone TEXT NOT NULL,
        address TEXT NOT NULL,
        city TEXT,
        postalCode TEXT,
        totalPrice REAL NOT NULL,
        shippingFee REAL DEFAULT 60,
        discountAmount REAL DEFAULT 0,
        finalTotal REAL,
        paymentStatus TEXT DEFAULT 'pending',
        deliveryStatus TEXT DEFAULT 'pending',
        paymentMethod TEXT DEFAULT 'bank_transfer',
        trackingNumber TEXT,
        items TEXT NOT NULL,
        notes TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(userId) REFERENCES users(id)
      )
    `, (err) => {
      if (err) console.error('Error creating orders table:', err);
      else console.log('✓ Orders table initialized');
    });

    // ========== ORDER ITEMS TABLE ==========
    db.run(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        orderId TEXT NOT NULL,
        productId INTEGER,
        productName TEXT NOT NULL,
        price REAL NOT NULL,
        quantity INTEGER NOT NULL,
        size TEXT,
        color TEXT,
        FOREIGN KEY(orderId) REFERENCES orders(id),
        FOREIGN KEY(productId) REFERENCES products(id)
      )
    `, (err) => {
      if (err) console.error('Error creating order_items table:', err);
      else console.log('✓ Order_items table initialized');
    });

    // ========== PAYMENT HISTORY TABLE ==========
    db.run(`
      CREATE TABLE IF NOT EXISTS payment_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        orderId TEXT NOT NULL,
        amount REAL NOT NULL,
        paymentMethod TEXT,
        paymentReference TEXT,
        status TEXT DEFAULT 'pending',
        transactionId TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(orderId) REFERENCES orders(id)
      )
    `, (err) => {
      if (err) console.error('Error creating payment_history table:', err);
      else console.log('✓ Payment_history table initialized');
    });

    // ========== REVIEWS TABLE ==========
    db.run(`
      CREATE TABLE IF NOT EXISTS reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        productId INTEGER NOT NULL,
        userId INTEGER NOT NULL,
        orderId TEXT,
        rating INTEGER DEFAULT 5,
        comment TEXT,
        helpfulCount INTEGER DEFAULT 0,
        isVerified BOOLEAN DEFAULT 0,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(productId) REFERENCES products(id),
        FOREIGN KEY(userId) REFERENCES users(id),
        FOREIGN KEY(orderId) REFERENCES orders(id)
      )
    `, (err) => {
      if (err) console.error('Error creating reviews table:', err);
      else console.log('✓ Reviews table initialized');
    });

    // ========== WISHLIST TABLE ==========
    db.run(`
      CREATE TABLE IF NOT EXISTS wishlist (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER NOT NULL,
        productId INTEGER NOT NULL,
        addedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(userId) REFERENCES users(id),
        FOREIGN KEY(productId) REFERENCES products(id),
        UNIQUE(userId, productId)
      )
    `, (err) => {
      if (err) console.error('Error creating wishlist table:', err);
      else console.log('✓ Wishlist table initialized');
    });

    // ========== INVENTORY TABLE ==========
    db.run(`
      CREATE TABLE IF NOT EXISTS inventory (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        productId INTEGER NOT NULL,
        stock INTEGER DEFAULT 0,
        reorderLevel INTEGER DEFAULT 10,
        lastRestocked DATETIME,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(productId) REFERENCES products(id)
      )
    `, (err) => {
      if (err) console.error('Error creating inventory table:', err);
      else console.log('✓ Inventory table initialized');
    });

    // ========== ACTIVITY LOGS TABLE ==========
    db.run(`
      CREATE TABLE IF NOT EXISTS activity_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER,
        action TEXT NOT NULL,
        description TEXT,
        entityType TEXT,
        entityId TEXT,
        ipAddress TEXT,
        userAgent TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(userId) REFERENCES users(id)
      )
    `, (err) => {
      if (err) console.error('Error creating activity_logs table:', err);
      else console.log('✓ Activity_logs table initialized');
    });

    // ========== ADMIN LOGS TABLE ==========
    db.run(`
      CREATE TABLE IF NOT EXISTS admin_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        adminId INTEGER NOT NULL,
        action TEXT NOT NULL,
        targetType TEXT,
        targetId TEXT,
        oldValue TEXT,
        newValue TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(adminId) REFERENCES users(id)
      )
    `, (err) => {
      if (err) console.error('Error creating admin_logs table:', err);
      else console.log('✓ Admin_logs table initialized');
    });

    // ========== SETTINGS TABLE ==========
    db.run(`
      CREATE TABLE IF NOT EXISTS settings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        key TEXT UNIQUE NOT NULL,
        value TEXT,
        dataType TEXT DEFAULT 'string',
        description TEXT,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) console.error('Error creating settings table:', err);
      else console.log('✓ Settings table initialized');
    });

    // ========== PROMOTIONS TABLE ==========
    db.run(`
      CREATE TABLE IF NOT EXISTS promotions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT UNIQUE NOT NULL,
        description TEXT,
        discountType TEXT,
        discountValue REAL,
        minPurchase REAL,
        maxDiscount REAL,
        usageLimit INTEGER,
        usageCount INTEGER DEFAULT 0,
        validFrom DATETIME,
        validTo DATETIME,
        isActive BOOLEAN DEFAULT 1,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) console.error('Error creating promotions table:', err);
      else console.log('✓ Promotions table initialized');
    });

    // ========== NOTIFICATIONS TABLE ==========
    db.run(`
      CREATE TABLE IF NOT EXISTS notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER,
        type TEXT,
        title TEXT,
        message TEXT,
        relatedOrderId TEXT,
        isRead BOOLEAN DEFAULT 0,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(userId) REFERENCES users(id)
      )
    `, (err) => {
      if (err) console.error('Error creating notifications table:', err);
      else console.log('✓ Notifications table initialized');
    });
  });
}

module.exports = db;

