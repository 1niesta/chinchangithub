const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./database');

const JWT_SECRET = process.env.JWT_SECRET || 'fashion-store-secret-key-2025';

/**
 * ลงทะเบียนผู้ใช้ใหม่
 */
function register(email, password, fullName, role, callback) {
  // ตรวจสอบว่าอีเมลมีอยู่แล้วหรือไม่
  db.get('SELECT * FROM users WHERE email = ?', [email], (err, row) => {
    if (err) {
      return callback({ error: 'Database error' });
    }
    if (row) {
      return callback({ error: 'อีเมลนี้มีการลงทะเบียนแล้ว' });
    }

    // แฮชรหัสผ่าน
    bcryptjs.hash(password, 10, (err, hash) => {
      if (err) {
        return callback({ error: 'Error hashing password' });
      }

      // บันทึกผู้ใช้ใหม่
      const userRole = role || 'customer';
      db.run(
        'INSERT INTO users (email, password, fullName, role) VALUES (?, ?, ?, ?)',
        [email, hash, fullName, userRole],
        function (err) {
          if (err) {
            return callback({ error: 'Error creating user' });
          }
          callback({ success: true, message: 'ลงทะเบียนสำเร็จ' });
        }
      );
    });
  });
}

/**
 * เข้าสู่ระบบ
 */
function login(email, password, callback) {
  db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
    if (err) {
      return callback({ error: 'Database error' });
    }
    if (!user) {
      return callback({ error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' });
    }

    // เปรียบเทียบรหัสผ่าน
    bcryptjs.compare(password, user.password, (err, isMatch) => {
      if (err) {
        return callback({ error: 'Error comparing password' });
      }
      if (!isMatch) {
        return callback({ error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' });
      }

      // สร้าง JWT Token
      const token = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      callback({
        success: true,
        token: token,
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role
        }
      });
    });
  });
}

/**
 * ตรวจสอบ JWT Token
 */
function verifyToken(token) {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return { valid: true, user: decoded };
  } catch (err) {
    return { valid: false, error: 'Invalid or expired token' };
  }
}

/**
 * Middleware ตรวจสอบ authentication
 */
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const verified = verifyToken(token);
  if (!verified.valid) {
    return res.status(401).json({ error: verified.error });
  }

  req.user = verified.user;
  next();
}

/**
 * Middleware ตรวจสอบ admin
 */
function adminMiddleware(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied - admin only' });
  }
  next();
}

module.exports = {
  register,
  login,
  verifyToken,
  authMiddleware,
  adminMiddleware
};
