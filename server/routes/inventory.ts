import { RequestHandler } from "express";
import { z } from "zod";
import { db, productRepo, inventoryRepo, supplierRepo, receiptRepo } from "../database";

const AdjustSchema = z.object({
  product_id: z.number().int().positive(),
  delta: z.number().int().refine((n) => n !== 0, { message: "تغییر موجودی نمی‌تواند صفر باشد" }),
  reason: z.string().max(200).optional(),
});

export const getStock: RequestHandler = (_req, res) => {
  try {
    const rows = db.prepare(`
      SELECT id, name, category, price, stock, status, image_url
      FROM products
      ORDER BY name ASC
    `).all();

    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Get stock error:', error);
    res.status(500).json({ success: false, message: 'خطا در دریافت موجودی' });
  }
};

export const getMovements: RequestHandler = (req, res) => {
  try {
    const productId = req.query.product_id ? Number(req.query.product_id) : undefined;
    const limit = req.query.limit ? Number(req.query.limit) : 50;
    const offset = req.query.offset ? Number(req.query.offset) : 0;

    const list = inventoryRepo.listMovements({ product_id: productId, limit, offset });
    res.json({ success: true, data: list });
  } catch (error) {
    console.error('Get movements error:', error);
    res.status(500).json({ success: false, message: 'خطا در دریافت تاریخچه موجودی' });
  }
};

export const adjustStock: RequestHandler = (req, res) => {
  try {
    const parsed = AdjustSchema.parse(req.body);

    const product = productRepo.getById(parsed.product_id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'محصول یافت نشد' });
    }

    const newStock = (product.stock || 0) + parsed.delta;
    if (newStock < 0) {
      return res.status(400).json({ success: false, message: 'موجودی نمی‌تواند منفی شود' });
    }

    productRepo.updateStock(parsed.product_id, newStock);
    inventoryRepo.addMovement({
      product_id: parsed.product_id,
      delta: parsed.delta,
      type: 'adjustment',
      reason: parsed.reason || 'manual adjustment',
    });

    const updated = productRepo.getById(parsed.product_id);
    res.json({ success: true, message: 'موجودی به‌روزرسانی شد', data: updated });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, message: 'داده‌ه��ی نامعتبر', errors: error.errors.map(e => ({ field: e.path.join('.'), message: e.message })) });
    }
    console.error('Adjust stock error:', error);
    res.status(500).json({ success: false, message: 'خطا در به‌روزرسانی موجودی' });
  }
};

export const getLowStock: RequestHandler = (req, res) => {
  try {
    const threshold = req.query.threshold ? Number(req.query.threshold) : 5;
    const list = inventoryRepo.getLowStock(threshold);
    res.json({ success: true, data: list, threshold });
  } catch (error) {
    console.error('Low stock error:', error);
    res.status(500).json({ success: false, message: 'خطا در دریافت گزارش کمبود موجودی' });
  }
};

// Suppliers
const SupplierCreateSchema = z.object({
  name: z.string().min(1, 'نام تامین‌کننده الزامی است'),
  contact_name: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
});

export const listSuppliers: RequestHandler = (_req, res) => {
  try {
    const list = supplierRepo.list();
    res.json({ success: true, data: list });
  } catch (error) {
    console.error('List suppliers error:', error);
    res.status(500).json({ success: false, message: 'خطا در دریافت تامین‌کنندگان' });
  }
};

export const createSupplier: RequestHandler = (req, res) => {
  try {
    const parsed = SupplierCreateSchema.parse(req.body);
    const id = supplierRepo.create(parsed);
    const created = db.prepare('SELECT * FROM suppliers WHERE id = ?').get(id);
    res.status(201).json({ success: true, message: 'تامین‌کننده ایجاد شد', data: created });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, message: 'داده‌های نامعتبر', errors: error.errors.map(e => ({ field: e.path.join('.'), message: e.message })) });
    }
    console.error('Create supplier error:', error);
    res.status(500).json({ success: false, message: 'خطا در ایجاد تامین‌کننده' });
  }
};

// Receipts (Goods Receipt)
const ReceiptCreateSchema = z.object({
  supplier_id: z.number().int().positive().optional(),
  reference: z.string().optional(),
  notes: z.string().optional(),
  date: z.string().optional(),
  lines: z.array(z.object({
    product_id: z.number().int().positive(),
    quantity: z.number().int().positive(),
    unit_cost: z.number().int().nonnegative().optional(),
  })).min(1),
});

export const createReceipt: RequestHandler = (req, res) => {
  try {
    const parsed = ReceiptCreateSchema.parse(req.body);
    const id = receiptRepo.createWithLines(parsed);
    const header = db.prepare(`
      SELECT r.*, s.name as supplier_name
      FROM inventory_receipts r
      LEFT JOIN suppliers s ON s.id = r.supplier_id
      WHERE r.id = ?
    `).get(id);
    res.status(201).json({ success: true, message: 'رسید دریافت ثبت شد', data: header });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, message: 'داده‌های نامعتبر', errors: error.errors.map(e => ({ field: e.path.join('.'), message: e.message })) });
    }
    console.error('Create receipt error:', error);
    res.status(500).json({ success: false, message: 'خطا در ثبت رسید دریافت' });
  }
};

export const listReceipts: RequestHandler = (_req, res) => {
  try {
    const list = receiptRepo.list();
    res.json({ success: true, data: list });
  } catch (error) {
    console.error('List receipts error:', error);
    res.status(500).json({ success: false, message: 'خطا در دریافت رسیدها' });
  }
};
