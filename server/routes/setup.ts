import { RequestHandler } from "express";
import bcrypt from "bcryptjs";
import { db } from "../database";

// Create default admin user (one-time setup)
export const createDefaultAdmin: RequestHandler = async (req, res) => {
  try {
    // Check if any admin user exists
    const existingAdmin = db.prepare('SELECT id FROM users WHERE role = ? LIMIT 1').get('admin');
    
    if (existingAdmin) {
      return res.status(400).json({
        success: false,
        message: "Admin user already exists"
      });
    }

    // Check if any users exist at all
    const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
    
    // Create admin user
    const passwordHash = bcrypt.hashSync('admin123', 10);
    
    const insertUser = db.prepare(`
      INSERT INTO users (email, password_hash, first_name, last_name, role)
      VALUES (?, ?, ?, ?, ?)
    `);
    
    const result = insertUser.run(
      'admin@curtainsara.com',
      passwordHash,
      'مدیر',
      'سیستم',
      'admin'
    );

    console.log('✅ Default admin user created via API');

    res.status(201).json({
      success: true,
      message: "Admin user created successfully",
      data: {
        email: "admin@curtainsara.com",
        password: "admin123",
        note: "Please change password after first login"
      }
    });

  } catch (error) {
    console.error('Create admin error:', error);
    res.status(500).json({
      success: false,
      message: "خطا در ایجاد کاربر ادمین"
    });
  }
};

// Reset admin password
export const resetAdminPassword: RequestHandler = async (req, res) => {
  try {
    // Check if admin user exists
    const existingAdmin = db.prepare('SELECT id FROM users WHERE email = ? AND role = ?').get('admin@curtainsara.com', 'admin');

    if (!existingAdmin) {
      return res.status(404).json({
        success: false,
        message: "Admin user not found"
      });
    }

    // Reset password to admin123
    const passwordHash = bcrypt.hashSync('admin123', 10);

    const updateUser = db.prepare(`
      UPDATE users
      SET password_hash = ?, updated_at = CURRENT_TIMESTAMP
      WHERE email = ? AND role = ?
    `);

    updateUser.run(passwordHash, 'admin@curtainsara.com', 'admin');

    console.log('✅ Admin password reset via API');

    res.json({
      success: true,
      message: "Admin password reset successfully",
      data: {
        email: "admin@curtainsara.com",
        password: "admin123",
        note: "Password has been reset to default"
      }
    });

  } catch (error) {
    console.error('Reset admin password error:', error);
    res.status(500).json({
      success: false,
      message: "خطا در تنظیم مجدد رمز عبور ادمین"
    });
  }
};

// Check admin status
export const checkAdminStatus: RequestHandler = (req, res) => {
  try {
    const adminUsers = db.prepare('SELECT id, email, first_name, last_name FROM users WHERE role = ?').all('admin');
    const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };

    res.json({
      success: true,
      data: {
        hasAdmin: adminUsers.length > 0,
        adminUsers: adminUsers,
        totalUsers: totalUsers.count
      }
    });
  } catch (error) {
    console.error('Check admin status error:', error);
    res.status(500).json({
      success: false,
      message: "خطا در بررسی وضعیت ادمین"
    });
  }
};
