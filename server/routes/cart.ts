import { RequestHandler } from "express";
import { z } from "zod";
import { cartRepo, productRepo } from "../database";

// Validation schemas
const AddToCartSchema = z.object({
  product_id: z.number().positive("شناسه محصول نامعتبر است"),
  quantity: z.number().positive("تعداد باید مثبت باشد").default(1)
});

const UpdateQuantitySchema = z.object({
  quantity: z.number().min(0, "تعداد نمی‌تواند منفی باشد")
});

// Get cart items
export const getCart: RequestHandler = (req, res) => {
  try {
    const user = (req as any).user;
    const sessionId = req.headers['x-session-id'] as string;

    let cartItems;
    if (user) {
      cartItems = cartRepo.getByUser(user.userId);
    } else if (sessionId) {
      cartItems = cartRepo.getBySession(sessionId);
    } else {
      cartItems = [];
    }

    // Calculate totals
    const subtotal = cartItems.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);
    const itemCount = cartItems.reduce((sum: number, item: any) => sum + item.quantity, 0);

    res.json({
      success: true,
      data: {
        items: cartItems,
        subtotal,
        itemCount
      }
    });
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({
      success: false,
      message: "خطا در دریافت سبد خرید"
    });
  }
};

// Add item to cart
export const addToCart: RequestHandler = (req, res) => {
  try {
    const user = (req as any).user;
    const sessionId = req.headers['x-session-id'] as string;
    const validatedData = AddToCartSchema.parse(req.body);

    // Check if product exists and has enough stock
    const product = productRepo.getById(validatedData.product_id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "محصول پیدا نشد"
      });
    }

    if (product.stock < validatedData.quantity) {
      return res.status(400).json({
        success: false,
        message: "موجودی کافی نیست"
      });
    }

    if (product.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: "محصول غیرفعال است"
      });
    }

    // Check if item already exists in cart
    const existingItems = user 
      ? cartRepo.getByUser(user.userId)
      : cartRepo.getBySession(sessionId);

    const existingItem = existingItems.find((item: any) => item.product_id === validatedData.product_id);

    if (existingItem) {
      // Update quantity
      const newQuantity = existingItem.quantity + validatedData.quantity;
      if (newQuantity > product.stock) {
        return res.status(400).json({
          success: false,
          message: "موجودی کافی نیست"
        });
      }
      cartRepo.updateQuantity(existingItem.id, newQuantity);
    } else {
      // Add new item
      cartRepo.addItem(
        user ? user.userId : null,
        validatedData.product_id,
        validatedData.quantity,
        user ? undefined : sessionId
      );
    }

    res.json({
      success: true,
      message: "محصول به سبد خرید اضافه شد"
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

    console.error('Add to cart error:', error);
    res.status(500).json({
      success: false,
      message: "خطا در افزودن به سبد خرید"
    });
  }
};

// Update cart item quantity
export const updateCartItem: RequestHandler = (req, res) => {
  try {
    const itemId = parseInt(req.params.id);
    const validatedData = UpdateQuantitySchema.parse(req.body);

    if (isNaN(itemId)) {
      return res.status(400).json({
        success: false,
        message: "شناسه آیتم نامعتبر است"
      });
    }

    if (validatedData.quantity === 0) {
      // Remove item
      cartRepo.removeItem(itemId);
      return res.json({
        success: true,
        message: "محصول از سبد خرید حذف شد"
      });
    }

    // Update quantity
    const updated = cartRepo.updateQuantity(itemId, validatedData.quantity);
    
    if (updated.changes === 0) {
      return res.status(404).json({
        success: false,
        message: "آیتم پیدا نشد"
      });
    }

    res.json({
      success: true,
      message: "تعداد محصول به‌روزرسانی شد"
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

    console.error('Update cart item error:', error);
    res.status(500).json({
      success: false,
      message: "خطا در به‌روزرسانی سبد خرید"
    });
  }
};

// Remove item from cart
export const removeFromCart: RequestHandler = (req, res) => {
  try {
    const itemId = parseInt(req.params.id);

    if (isNaN(itemId)) {
      return res.status(400).json({
        success: false,
        message: "شناسه آیتم نامعتبر است"
      });
    }

    const removed = cartRepo.removeItem(itemId);
    
    if (removed.changes === 0) {
      return res.status(404).json({
        success: false,
        message: "آیتم پیدا نشد"
      });
    }

    res.json({
      success: true,
      message: "محصول از سبد خرید حذف شد"
    });
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({
      success: false,
      message: "خطا در حذف از سبد خرید"
    });
  }
};

// Clear entire cart
export const clearCart: RequestHandler = (req, res) => {
  try {
    const user = (req as any).user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "ورود الزامی است"
      });
    }

    cartRepo.clearCart(user.userId);

    res.json({
      success: true,
      message: "سبد خرید خالی شد"
    });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({
      success: false,
      message: "خطا در خالی کردن سبد خرید"
    });
  }
};
