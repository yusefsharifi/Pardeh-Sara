import { RequestHandler } from "express";
import { z } from "zod";
import { db, cartRepo, productRepo } from "../database";

// Validation schemas
const CreateOrderSchema = z.object({
  shipping_address: z.string().min(1, "آدرس ارسال الزامی است"),
  payment_method: z.enum(["credit_card", "bank_transfer", "cash_on_delivery"]),
  discount_code: z.string().optional(),
  notes: z.string().optional()
});

// Order repository functions
const orderRepo = {
  create: (orderData: any) => {
    const insert = db.prepare(`
      INSERT INTO orders (user_id, customer_name, customer_email, customer_phone, shipping_address, 
                         total_amount, discount_amount, discount_code, payment_method, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const result = insert.run(
      orderData.user_id,
      orderData.customer_name,
      orderData.customer_email,
      orderData.customer_phone,
      orderData.shipping_address,
      orderData.total_amount,
      orderData.discount_amount || 0,
      orderData.discount_code,
      orderData.payment_method,
      orderData.notes
    );
    
    return result.lastInsertRowid;
  },

  addItems: (orderId: number, items: any[]) => {
    const insert = db.prepare(`
      INSERT INTO order_items (order_id, product_id, quantity, price_at_time)
      VALUES (?, ?, ?, ?)
    `);

    for (const item of items) {
      insert.run(orderId, item.product_id, item.quantity, item.price);
    }
  },

  getByUser: (userId: number) => {
    return db.prepare(`
      SELECT o.*, 
             GROUP_CONCAT(
               json_object(
                 'product_id', oi.product_id,
                 'product_name', p.name,
                 'quantity', oi.quantity,
                 'price', oi.price_at_time,
                 'image_url', p.image_url
               )
             ) as items
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN products p ON oi.product_id = p.id
      WHERE o.user_id = ?
      GROUP BY o.id
      ORDER BY o.created_at DESC
    `).all(userId);
  },

  getAll: () => {
    return db.prepare(`
      SELECT o.*, 
             COUNT(oi.id) as item_count,
             GROUP_CONCAT(p.name) as product_names
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN products p ON oi.product_id = p.id
      GROUP BY o.id
      ORDER BY o.created_at DESC
    `).all();
  },

  getById: (id: number) => {
    return db.prepare(`
      SELECT o.*, 
             GROUP_CONCAT(
               json_object(
                 'product_id', oi.product_id,
                 'product_name', p.name,
                 'quantity', oi.quantity,
                 'price', oi.price_at_time,
                 'image_url', p.image_url
               )
             ) as items
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN products p ON oi.product_id = p.id
      WHERE o.id = ?
      GROUP BY o.id
    `).get(id);
  },

  updateStatus: (id: number, status: string) => {
    const update = db.prepare(`
      UPDATE orders 
      SET status = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `);
    return update.run(status, id);
  },

  updatePaymentStatus: (id: number, paymentStatus: string) => {
    const update = db.prepare(`
      UPDATE orders 
      SET payment_status = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `);
    return update.run(paymentStatus, id);
  }
};

// Create new order
export const createOrder: RequestHandler = async (req, res) => {
  try {
    const user = (req as any).user;
    const validatedData = CreateOrderSchema.parse(req.body);

    // Get user cart items
    const cartItems = cartRepo.getByUser(user.userId);
    
    if (cartItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: "سبد خرید خالی است"
      });
    }

    // Calculate total
    const subtotal = cartItems.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);
    
    // Apply discount (simulation)
    let discountAmount = 0;
    if (validatedData.discount_code) {
      if (validatedData.discount_code.toLowerCase() === "welcome10") {
        discountAmount = Math.round(subtotal * 0.1);
      }
    }

    const shippingCost = subtotal >= 500000 ? 0 : 50000;
    const totalAmount = subtotal - discountAmount + shippingCost;

    // Get user info
    const userInfo = db.prepare('SELECT * FROM users WHERE id = ?').get(user.userId) as any;

    // Create order
    const orderId = orderRepo.create({
      user_id: user.userId,
      customer_name: `${userInfo.first_name} ${userInfo.last_name}`,
      customer_email: userInfo.email,
      customer_phone: userInfo.phone,
      shipping_address: validatedData.shipping_address,
      total_amount: totalAmount,
      discount_amount: discountAmount,
      discount_code: validatedData.discount_code,
      payment_method: validatedData.payment_method,
      notes: validatedData.notes
    });

    // Add order items
    orderRepo.addItems(orderId as number, cartItems);

    // Update product stock and log movement
    for (const item of cartItems) {
      const product = productRepo.getById(item.product_id);
      if (product) {
        const newStock = Math.max((product.stock || 0) - item.quantity, 0);
        productRepo.updateStock(item.product_id, newStock);
        db.prepare(`
          INSERT INTO inventory_movements (product_id, delta, type, reason, ref_type, ref_id)
          VALUES (?, ?, 'sale', 'order fulfillment', 'order', ?)
        `).run(item.product_id, -item.quantity, orderId);
      }
    }

    // Clear cart
    cartRepo.clearCart(user.userId);

    // Generate tracking number (simulation)
    const trackingNumber = `CS${Date.now()}${Math.floor(Math.random() * 1000)}`;
    db.prepare('UPDATE orders SET tracking_number = ? WHERE id = ?').run(trackingNumber, orderId);

    const newOrder = orderRepo.getById(orderId as number);

    res.status(201).json({
      success: true,
      message: "سفارش با موفقیت ثبت شد",
      data: newOrder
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

    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: "خطا در ثبت سفارش"
    });
  }
};

// Get user orders
export const getUserOrders: RequestHandler = (req, res) => {
  try {
    const user = (req as any).user;
    const orders = orderRepo.getByUser(user.userId);
    
    res.json({
      success: true,
      data: orders
    });
  } catch (error) {
    console.error('Get user orders error:', error);
    res.status(500).json({
      success: false,
      message: "خطا در دریافت سفارشات"
    });
  }
};

// Get all orders (admin only)
export const getAllOrders: RequestHandler = (req, res) => {
  try {
    const orders = orderRepo.getAll();
    
    res.json({
      success: true,
      data: orders
    });
  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({
      success: false,
      message: "خطا در دریافت سفارشات"
    });
  }
};

// Get single order
export const getOrder: RequestHandler = (req, res) => {
  try {
    const orderId = parseInt(req.params.id);
    const user = (req as any).user;
    
    if (isNaN(orderId)) {
      return res.status(400).json({
        success: false,
        message: "شناسه سفارش نامعتبر است"
      });
    }

    const order = orderRepo.getById(orderId) as any;
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "سفارش پیدا نشد"
      });
    }

    // Check if user owns this order or is admin
    if (order.user_id !== user.userId && user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: "دسترسی محدود"
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({
      success: false,
      message: "خطا در دریافت سفارش"
    });
  }
};

// Update order status (admin only)
export const updateOrderStatus: RequestHandler = (req, res) => {
  try {
    const orderId = parseInt(req.params.id);
    const { status } = req.body;
    
    if (isNaN(orderId)) {
      return res.status(400).json({
        success: false,
        message: "شناسه سفارش نامعتبر است"
      });
    }

    const validStatuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "وضعیت نامعتبر است"
      });
    }

    const updated = orderRepo.updateStatus(orderId, status);
    
    if (updated.changes === 0) {
      return res.status(404).json({
        success: false,
        message: "سفارش پیدا نشد"
      });
    }

    const updatedOrder = orderRepo.getById(orderId);

    res.json({
      success: true,
      message: "وضعیت سفارش به‌روزرسانی شد",
      data: updatedOrder
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({
      success: false,
      message: "خطا در به‌روزرسانی وضعیت ��فارش"
    });
  }
};
