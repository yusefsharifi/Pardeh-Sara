import { RequestHandler } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { userRepo } from "../database";

const JWT_SECRET = process.env.JWT_SECRET || "curtain-sara-secret-key";

// Validation schemas
const RegisterSchema = z.object({
  email: z.string().email("ایمیل نامعتبر است"),
  password: z.string().min(6, "رمز عبور باید حداقل ۶ کاراکتر باشد"),
  first_name: z.string().min(1, "نام الزامی است"),
  last_name: z.string().min(1, "نام خانوادگی الزامی است"),
  phone: z.string().optional(),
  address: z.string().optional()
});

const LoginSchema = z.object({
  email: z.string().email("ایمیل نامعتبر است"),
  password: z.string().min(1, "رمز عبور الزامی است")
});

const ChangePasswordSchema = z.object({
  current_password: z.string().min(1, "رمز عبور فعلی الزامی است"),
  new_password: z.string().min(6, "رمز عبور جدید باید حداقل ۶ کاراکتر باشد")
});

// Helper function to generate JWT token
const generateToken = (userId: number, email: string, role: string) => {
  return jwt.sign({ userId, email, role }, JWT_SECRET, { expiresIn: '30d' });
};

// Helper function to verify JWT token
export const verifyToken = (token: string) => {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: number; email: string; role: string };
  } catch (error) {
    return null;
  }
};

// Middleware to authenticate requests
export const authenticateUser: RequestHandler = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "دسترسی غیرمجاز - توکن ارائه نشده"
    });
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({
      success: false,
      message: "دسترسی غیرمجاز - توکن نامعتبر"
    });
  }

  (req as any).user = decoded;
  next();
};

// Middleware to check admin role
export const requireAdmin: RequestHandler = (req, res, next) => {
  const user = (req as any).user;
  if (!user || user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: "دسترسی محدود - نیاز به مجوز مدیر"
    });
  }
  next();
};

// Register new user
export const register: RequestHandler = async (req, res) => {
  try {
    const validatedData = RegisterSchema.parse(req.body);
    
    // Check if user already exists
    const existingUser = userRepo.getByEmail(validatedData.email);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "کاربری با این ایمیل قبلاً ثبت‌نام کرده است"
      });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(validatedData.password, 12);

    // Create user
    const userId = userRepo.create({
      ...validatedData,
      password_hash: passwordHash
    });

    // Get user data (without password)
    const newUser = userRepo.getById(userId as number);

    // Generate token
    const token = generateToken(newUser.id, newUser.email, newUser.role);

    res.status(201).json({
      success: true,
      message: "ثبت‌نام با موفقیت انجام شد",
      data: {
        user: newUser,
        token
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: "داده‌های ورودی نامعتبر",
        errors: error.errors.map(e => ({
          field: e.path.join('.'),
          message: e.message
        }))
      });
    }

    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: "خطا در ثبت‌نام"
    });
  }
};

// Login user
export const login: RequestHandler = async (req, res) => {
  try {
    const validatedData = LoginSchema.parse(req.body);
    
    // Find user
    const user = userRepo.getByEmail(validatedData.email) as any;
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "ایمیل یا رمز عبور اشتباه است"
      });
    }

    // Check if user is active
    if (!user.is_active) {
      return res.status(401).json({
        success: false,
        message: "حساب کاربری غیرفعال است"
      });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(validatedData.password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: "ایمیل یا رمز عبور اشتباه است"
      });
    }

    // Get user data (without password)
    const userData = userRepo.getById(user.id);

    // Generate token
    const token = generateToken(user.id, user.email, user.role);

    res.json({
      success: true,
      message: "ورود با موفقیت انجام شد",
      data: {
        user: userData,
        token
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: "داده‌های ورودی نامعتبر",
        errors: error.errors.map(e => ({
          field: e.path.join('.'),
          message: e.message
        }))
      });
    }

    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: "خطا در ورود"
    });
  }
};

// Get current user profile
export const getProfile: RequestHandler = (req, res) => {
  try {
    const user = (req as any).user;
    const userData = userRepo.getById(user.userId);
    
    if (!userData) {
      return res.status(404).json({
        success: false,
        message: "کاربر پیدا نشد"
      });
    }

    res.json({
      success: true,
      data: userData
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: "خطا در دریافت پروفایل"
    });
  }
};

// Update user profile
export const updateProfile: RequestHandler = (req, res) => {
  try {
    const user = (req as any).user;
    const { first_name, last_name, phone, address } = req.body;

    if (!first_name || !last_name) {
      return res.status(400).json({
        success: false,
        message: "نام و نام خانوادگی الزامی است"
      });
    }

    const updated = userRepo.update(user.userId, {
      first_name,
      last_name,
      phone,
      address
    });

    if (updated.changes === 0) {
      return res.status(404).json({
        success: false,
        message: "کاربر پیدا نشد"
      });
    }

    const updatedUser = userRepo.getById(user.userId);

    res.json({
      success: true,
      message: "پروفایل با موفقیت به‌روزرسانی شد",
      data: updatedUser
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: "خطا در به‌روزرسانی پروفایل"
    });
  }
};

// Change password
export const changePassword: RequestHandler = async (req, res) => {
  try {
    const user = (req as any).user;
    const validatedData = ChangePasswordSchema.parse(req.body);

    // Get current user with password
    const currentUser = userRepo.getByEmail(user.email) as any;
    if (!currentUser) {
      return res.status(404).json({
        success: false,
        message: "کاربر پیدا نشد"
      });
    }

    // Verify current password
    const isValidPassword = await bcrypt.compare(validatedData.current_password, currentUser.password_hash);
    if (!isValidPassword) {
      return res.status(400).json({
        success: false,
        message: "رمز عبور فعلی اشتباه است"
      });
    }

    // Hash new password
    const newPasswordHash = await bcrypt.hash(validatedData.new_password, 12);

    // Update password
    userRepo.updatePassword(user.userId, newPasswordHash);

    res.json({
      success: true,
      message: "رمز عبور با موفقیت تغییر کرد"
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: "داده‌های ورودی نامعتبر",
        errors: error.errors.map(e => ({
          field: e.path.join('.'),
          message: e.message
        }))
      });
    }

    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: "خطا در تغییر رمز عبور"
    });
  }
};

// Logout (client-side token removal)
export const logout: RequestHandler = (req, res) => {
  res.json({
    success: true,
    message: "خروج با موفقیت انجام شد"
  });
};
