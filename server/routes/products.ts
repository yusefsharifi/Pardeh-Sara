import { RequestHandler } from "express";
import { productRepo } from "../database";
import { z } from "zod";
import multer from "multer";
import * as XLSX from "xlsx";

// Validation schemas
const ProductCreateSchema = z.object({
  name: z.string().min(1, "نام محصول الزامی است"),
  category: z.enum(["blackout", "sheer", "classic", "modern"], {
    errorMap: () => ({ message: "دسته‌بندی نامعتبر است" })
  }),
  price: z.number().positive("قیمت باید مثبت باشد"),
  original_price: z.number().positive().optional(),
  stock: z.number().min(0, "موجودی نمی‌تواند منفی باشد").default(0),
  status: z.enum(["active", "inactive"]).default("active"),
  material: z.string().optional(),
  description: z.string().optional(),
  image_url: z.string().url("آدرس تصویر نامعتبر است").optional(),
  colors: z.array(z.string()).default([])
});

const ProductUpdateSchema = ProductCreateSchema.partial();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

const allowedCategories = ["blackout", "sheer", "classic", "modern"] as const;

type RawRow = Record<string, any>;

type NormalizedRow = Partial<z.input<typeof ProductCreateSchema>> & Record<string, any>;

type ImportSummary = {
  totalRows: number;
  createdCount: number;
  skippedCount: number;
  errors: Array<{ row: number; message: string }>;
};

const extractValue = (row: RawRow, keys: string[]): any => {
  for (const key of keys) {
    if (key in row && row[key] !== undefined && row[key] !== null && row[key] !== "") {
      return row[key];
    }
  }
  return undefined;
};

const normalizeRow = (row: RawRow): NormalizedRow => {
  const nameValue = extractValue(row, ["name", "Name", "نام", "product_name"]);
  const categoryValue = extractValue(row, ["category", "Category", "دسته", "group"]);
  const priceValue = extractValue(row, ["price", "Price", "قیمت"]);
  const originalPriceValue = extractValue(row, ["original_price", "OriginalPrice", "old_price"]);
  const stockValue = extractValue(row, ["stock", "Stock", "موجودی"]);
  const statusValue = extractValue(row, ["status", "Status", "وضعیت"]);
  const colorsValue = extractValue(row, ["colors", "Colors", "رنگ ها", "رنگ‌ها"]);
  const materialValue = extractValue(row, ["material", "Material", "جنس"]);
  const descriptionValue = extractValue(row, ["description", "Description", "توضیحات"]);
  const imageValue = extractValue(row, ["image_url", "Image", "ImageUrl", "تصویر"]);

  const cleanName = typeof nameValue === "string" ? nameValue.trim() : nameValue;
  const cleanCategory = typeof categoryValue === "string" ? categoryValue.trim().toLowerCase() : categoryValue;
  const normalizedCategory = allowedCategories.includes(cleanCategory as any) ? cleanCategory : "";

  const toInteger = (value: any): number | undefined => {
    if (value === undefined || value === null || value === "") return undefined;
    const numeric = Number(value);
    if (Number.isNaN(numeric)) return undefined;
    return Math.round(numeric);
  };

  const parsedPrice = toInteger(priceValue);
  const parsedOriginalPrice = toInteger(originalPriceValue);
  const parsedStock = toInteger(stockValue);

  const parseColors = (value: any): string[] => {
    if (!value) return [];
    if (Array.isArray(value)) {
      return value.map((color) => String(color).trim()).filter(Boolean);
    }
    if (typeof value === "string") {
      return value
        .split(/[،,]/)
        .map((color) => color.trim())
        .filter(Boolean);
    }
    return [];
  };

  const status = typeof statusValue === "string" && statusValue.trim().toLowerCase() === "inactive" ? "inactive" : "active";

  return {
    name: cleanName || "",
    category: normalizedCategory as any,
    price: parsedPrice ?? NaN,
    original_price: parsedOriginalPrice,
    stock: parsedStock ?? 0,
    status,
    material: typeof materialValue === "string" ? (materialValue.trim() || undefined) : undefined,
    description: typeof descriptionValue === "string" ? (descriptionValue.trim() || undefined) : undefined,
    image_url: typeof imageValue === "string" ? (imageValue.trim() || undefined) : undefined,
    colors: parseColors(colorsValue),
  };
};

// Get all products
export const getAllProducts: RequestHandler = (req, res) => {
  try {
    const { category, search } = req.query;
    
    let products = productRepo.getAll();
    
    // Filter by category
    if (category && category !== 'all') {
      products = products.filter(p => p.category === category);
    }
    
    // Filter by search term
    if (search) {
      const searchLower = (search as string).toLowerCase();
      products = products.filter(p => 
        p.name.toLowerCase().includes(searchLower) ||
        p.description?.toLowerCase().includes(searchLower)
      );
    }
    
    res.json({
      success: true,
      data: products,
      total: products.length
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({
      success: false,
      message: "خطا در دریافت محصولات"
    });
  }
};

// Get single product
export const getProduct: RequestHandler = (req, res) => {
  try {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: "شناسه محصول نامعتبر است"
      });
    }
    
    const product = productRepo.getById(id);
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "محصول پیدا نشد"
      });
    }
    
    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({
      success: false,
      message: "خطا در دریافت محصول"
    });
  }
};

// Create new product
export const createProduct: RequestHandler = (req, res) => {
  try {
    const validatedData = ProductCreateSchema.parse(req.body);
    
    const productId = productRepo.create(validatedData);
    const newProduct = productRepo.getById(productId as number);
    
    res.status(201).json({
      success: true,
      message: "محصول با موفقیت ایجاد شد",
      data: newProduct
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
    
    console.error('Error creating product:', error);
    res.status(500).json({
      success: false,
      message: "خطا در ایجاد محصول"
    });
  }
};

// Update product
export const updateProduct: RequestHandler = (req, res) => {
  try {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: "شناسه محصول نامعتبر است"
      });
    }
    
    const validatedData = ProductUpdateSchema.parse(req.body);
    
    const updated = productRepo.update(id, validatedData);
    
    if (updated === 0) {
      return res.status(404).json({
        success: false,
        message: "محصول پیدا نشد"
      });
    }
    
    const updatedProduct = productRepo.getById(id);
    
    res.json({
      success: true,
      message: "محصول با موفقیت به‌روزرسانی شد",
      data: updatedProduct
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
    
    console.error('Error updating product:', error);
    res.status(500).json({
      success: false,
      message: "خطا در به‌روزرسانی محصول"
    });
  }
};

// Delete product
export const deleteProduct: RequestHandler = (req, res) => {
  try {
    const id = parseInt(req.params.id);
    
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: "شناسه محصول نامعتبر است"
      });
    }
    
    const deleted = productRepo.delete(id);
    
    if (deleted === 0) {
      return res.status(404).json({
        success: false,
        message: "محصول پیدا نشد"
      });
    }
    
    res.json({
      success: true,
      message: "محصول با موفقیت حذف شد"
    });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({
      success: false,
      message: "خطا در حذف محصول"
    });
  }
};

// Update product status
export const updateProductStatus: RequestHandler = (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { status } = req.body;
    
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: "شناسه محصول نامعتبر است"
      });
    }
    
    if (!["active", "inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "وضعیت نامعتبر است"
      });
    }
    
    const updated = productRepo.updateStatus(id, status);
    
    if (updated === 0) {
      return res.status(404).json({
        success: false,
        message: "محصول پیدا نشد"
      });
    }
    
    const updatedProduct = productRepo.getById(id);
    
    res.json({
      success: true,
      message: "وضعیت محصول تغییر کرد",
      data: updatedProduct
    });
  } catch (error) {
    console.error('Error updating product status:', error);
    res.status(500).json({
      success: false,
      message: "خطا در تغییر وضعیت محصول"
    });
  }
};

// Update product stock
export const updateProductStock: RequestHandler = (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { stock } = req.body;

    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: "شناسه محصول نامعتبر است"
      });
    }

    if (typeof stock !== 'number' || stock < 0) {
      return res.status(400).json({
        success: false,
        message: "مقدار موجودی نامعتبر است"
      });
    }

    const updated = productRepo.updateStock(id, stock);

    if (updated === 0) {
      return res.status(404).json({
        success: false,
        message: "محصول پیدا نشد"
      });
    }

    const updatedProduct = productRepo.getById(id);

    res.json({
      success: true,
      message: "موجودی محصول به‌روزرسانی شد",
      data: updatedProduct
    });
  } catch (error) {
    console.error('Error updating product stock:', error);
    res.status(500).json({
      success: false,
      message: "خطا در به‌روزرسانی موجودی"
    });
  }
};

export const importProducts: RequestHandler = (req, res) => {
  upload.single('file')(req, res, async (err: any) => {
    if (err) {
      console.error('Error uploading product import file:', err);
      return res.status(400).json({
        success: false,
        message: 'بارگذاری فایل ناموفق ب��د'
      });
    }

    const file = (req as any).file as { buffer?: Buffer } | undefined;

    if (!file || !file.buffer) {
      return res.status(400).json({
        success: false,
        message: 'فایل اکسل دریافت نشد'
      });
    }

    try {
      const workbook = XLSX.read(file.buffer, { type: 'buffer' });
      const firstSheetName = workbook.SheetNames[0];

      if (!firstSheetName) {
        return res.status(400).json({
          success: false,
          message: 'برگه‌ای در فایل اکسل یافت نشد'
        });
      }

      const worksheet = workbook.Sheets[firstSheetName];
      const rows = XLSX.utils.sheet_to_json<RawRow>(worksheet, { defval: '' });

      if (rows.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'سطر قابل پردازشی در فایل وجود ندارد'
        });
      }

      const summary: ImportSummary = {
        totalRows: rows.length,
        createdCount: 0,
        skippedCount: 0,
        errors: [],
      };

      rows.forEach((row, index) => {
        const rowNumber = index + 2; // +2 to compensate for header row (row 1)
        const normalized = normalizeRow(row);
        const parsed = ProductCreateSchema.safeParse(normalized);

        if (!parsed.success) {
          const firstError = parsed.error.errors[0];
          summary.errors.push({
            row: rowNumber,
            message: firstError?.message || 'داده‌های ردیف نامعتبر است',
          });
          return;
        }

        if (productRepo.existsByName(parsed.data.name)) {
          summary.errors.push({
            row: rowNumber,
            message: 'محصولی با این نام قبلاً ثبت شده است',
          });
          return;
        }

        try {
          productRepo.create(parsed.data);
          summary.createdCount += 1;
        } catch (creationError) {
          console.error('Error importing product row:', creationError);
          summary.errors.push({
            row: rowNumber,
            message: 'خطا در ذخیره محصول در پایگاه داده',
          });
        }
      });

      summary.skippedCount = summary.errors.length;

      res.json({
        success: true,
        message: summary.createdCount
          ? `${summary.createdCount} محصول با موفقیت اضافه شد`
          : 'هیچ محصولی اضافه نشد',
        data: {
          summary,
        },
      });
    } catch (error) {
      console.error('Error processing Excel file:', error);
      res.status(500).json({
        success: false,
        message: 'خطا در پردازش فایل اکسل'
      });
    }
  });
};
