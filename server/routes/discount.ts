import { RequestHandler } from "express";
import { z } from "zod";
import { discountRepo } from "../database";

// Validation schemas
const ValidateDiscountSchema = z.object({
  code: z.string().min(1, "کد تخفیف الزامی است"),
  order_amount: z.number().positive("مبلغ سفارش باید مثبت باشد")
});

const CreateDiscountSchema = z.object({
  code: z.string().min(1, "کد تخفیف الزامی است").max(20, "کد تخفیف نباید بیش از ۲۰ کاراکتر باشد"),
  description: z.string().optional(),
  type: z.enum(["percentage", "fixed"], {
    errorMap: () => ({ message: "نوع تخفیف نامعتبر است" })
  }),
  value: z.number().positive("مقدار تخفیف باید مثبت باشد"),
  min_order_amount: z.number().min(0, "حداقل مبلغ سفارش نمی‌تواند م��فی باشد").default(0),
  max_uses: z.number().positive("حداکثر استفاده باید مثبت باشد").optional(),
  expires_at: z.string().optional()
});

// Validate discount code
export const validateDiscount: RequestHandler = (req, res) => {
  try {
    const validatedData = ValidateDiscountSchema.parse(req.body);
    
    const result = discountRepo.validateCode(validatedData.code, validatedData.order_amount);
    
    if (result.valid) {
      res.json({
        success: true,
        data: {
          discount: result.discount,
          discountAmount: result.discountAmount
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.message
      });
    }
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

    console.error('Validate discount error:', error);
    res.status(500).json({
      success: false,
      message: "خطا در اعتبارسنجی کد تخفیف"
    });
  }
};

// Apply discount code (mark as used)
export const applyDiscount: RequestHandler = (req, res) => {
  try {
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({
        success: false,
        message: "کد تخفیف الزامی است"
      });
    }

    const updated = discountRepo.incrementUsage(code);
    
    if (updated.changes === 0) {
      return res.status(404).json({
        success: false,
        message: "کد تخفیف پیدا نشد"
      });
    }

    res.json({
      success: true,
      message: "کد تخفیف اعمال شد"
    });
  } catch (error) {
    console.error('Apply discount error:', error);
    res.status(500).json({
      success: false,
      message: "خطا در اعمال کد تخفیف"
    });
  }
};

// Get all discount codes (admin only)
export const getAllDiscounts: RequestHandler = (req, res) => {
  try {
    const discounts = discountRepo.getAll();
    
    res.json({
      success: true,
      data: discounts
    });
  } catch (error) {
    console.error('Get all discounts error:', error);
    res.status(500).json({
      success: false,
      message: "خطا در دریافت کدهای تخفیف"
    });
  }
};

// Create discount code (admin only)
export const createDiscount: RequestHandler = (req, res) => {
  try {
    const validatedData = CreateDiscountSchema.parse(req.body);
    
    const discountId = discountRepo.create(validatedData);
    
    res.status(201).json({
      success: true,
      message: "کد تخفیف با موفقیت ایجاد شد",
      data: { id: discountId }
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

    console.error('Create discount error:', error);
    res.status(500).json({
      success: false,
      message: "خطا در ایجاد کد تخفیف"
    });
  }
};

// Delete discount code (admin only)
export const deleteDiscount: RequestHandler = (req, res) => {
  try {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: "شناسه کد تخفیف نامعتبر است"
      });
    }
    
    const deleted = discountRepo.delete(id);
    
    if (deleted.changes === 0) {
      return res.status(404).json({
        success: false,
        message: "کد تخفیف پیدا نشد"
      });
    }

    res.json({
      success: true,
      message: "کد تخفیف حذف شد"
    });
  } catch (error) {
    console.error('Delete discount error:', error);
    res.status(500).json({
      success: false,
      message: "خطا در حذف کد تخفیف"
    });
  }
};
