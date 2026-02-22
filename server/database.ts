import Database from 'better-sqlite3';
import path from 'path';

// Create database connection
const dbPath = path.join(process.cwd(), 'data.db');
export const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Create tables
export const initDatabase = () => {
  // Products table
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price INTEGER NOT NULL,
      original_price INTEGER,
      stock INTEGER DEFAULT 0,
      status TEXT DEFAULT 'active',
      material TEXT,
      description TEXT,
      image_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Product colors table (one-to-many relationship)
  db.exec(`
    CREATE TABLE IF NOT EXISTS product_colors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      color_name TEXT NOT NULL,
      FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE
    )
  `);

  // Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      phone TEXT,
      address TEXT,
      role TEXT DEFAULT 'customer',
      is_active BOOLEAN DEFAULT true,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Shopping cart table
  db.exec(`
    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      session_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE
    )
  `);

  // Wishlist table
  db.exec(`
    CREATE TABLE IF NOT EXISTS wishlist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE,
      UNIQUE(user_id, product_id)
    )
  `);

  // Orders table (updated)
  db.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      customer_name TEXT NOT NULL,
      customer_email TEXT,
      customer_phone TEXT,
      shipping_address TEXT,
      total_amount INTEGER NOT NULL,
      discount_amount INTEGER DEFAULT 0,
      discount_code TEXT,
      status TEXT DEFAULT 'pending',
      payment_status TEXT DEFAULT 'pending',
      payment_method TEXT,
      tracking_number TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    )
  `);

  // Order items table
  db.exec(`
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      price_at_time INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products (id)
    )
  `);

  // Discount codes table
  db.exec(`
    CREATE TABLE IF NOT EXISTS discount_codes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      description TEXT,
      type TEXT NOT NULL, -- 'percentage' or 'fixed'
      value INTEGER NOT NULL,
      min_order_amount INTEGER DEFAULT 0,
      max_uses INTEGER,
      used_count INTEGER DEFAULT 0,
      is_active BOOLEAN DEFAULT true,
      expires_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Consultations table
  db.exec(`
    CREATE TABLE IF NOT EXISTS consultations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT,
      preferred_date TEXT,
      preferred_time TEXT,
      room_type TEXT,
      window_count INTEGER,
      budget_range TEXT,
      notes TEXT,
      status TEXT DEFAULT 'pending',
      assigned_consultant TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    )
  `);

  // Inventory movements table (single-location phase)
  db.exec(`
    CREATE TABLE IF NOT EXISTS inventory_movements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      delta INTEGER NOT NULL,
      type TEXT NOT NULL,
      reason TEXT,
      ref_type TEXT,
      ref_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE
    )
  `);

  // Suppliers table
  db.exec(`
    CREATE TABLE IF NOT EXISTS suppliers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      contact_name TEXT,
      phone TEXT,
      email TEXT,
      address TEXT,
      notes TEXT,
      is_active BOOLEAN DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Inventory receipts (GRN)
  db.exec(`
    CREATE TABLE IF NOT EXISTS inventory_receipts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      supplier_id INTEGER,
      reference TEXT,
      notes TEXT,
      receipt_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (supplier_id) REFERENCES suppliers (id)
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS inventory_receipt_lines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      receipt_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      unit_cost INTEGER,
      FOREIGN KEY (receipt_id) REFERENCES inventory_receipts (id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products (id)
    )
  `);

  console.log('✅ Database tables created successfully');
};

// Product repository functions
export const productRepo = {
  getAll: () => {
    const products = db.prepare(`
      SELECT p.*, GROUP_CONCAT(pc.color_name) as colors
      FROM products p
      LEFT JOIN product_colors pc ON p.id = pc.product_id
      GROUP BY p.id
      ORDER BY p.created_at DESC
    `).all();

    return products.map(product => ({
      ...product,
      colors: product.colors ? product.colors.split(',') : []
    }));
  },

  getById: (id: number) => {
    const product = db.prepare(`
      SELECT p.*, GROUP_CONCAT(pc.color_name) as colors
      FROM products p
      LEFT JOIN product_colors pc ON p.id = pc.product_id
      WHERE p.id = ?
      GROUP BY p.id
    `).get(id);

    if (!product) return null;

    return {
      ...product,
      colors: product.colors ? product.colors.split(',') : []
    };
  },

  create: (productData: any) => {
    const insertProduct = db.prepare(`
      INSERT INTO products (name, category, price, original_price, stock, status, material, description, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertColor = db.prepare(`
      INSERT INTO product_colors (product_id, color_name)
      VALUES (?, ?)
    `);

    const transaction = db.transaction(() => {
      const result = insertProduct.run(
        productData.name,
        productData.category,
        productData.price,
        productData.original_price,
        productData.stock,
        productData.status || 'active',
        productData.material,
        productData.description,
        productData.image_url
      );

      const productId = result.lastInsertRowid;

      // Insert colors
      if (productData.colors && productData.colors.length > 0) {
        for (const color of productData.colors) {
          insertColor.run(productId, color.trim());
        }
      }

      return productId;
    });

    return transaction();
  },

  existsByName: (name: string) => {
    const record = db.prepare('SELECT 1 FROM products WHERE LOWER(name) = LOWER(?) LIMIT 1').get(name);
    return !!record;
  },

  update: (id: number, productData: any) => {
    const updateProduct = db.prepare(`
      UPDATE products 
      SET name = ?, category = ?, price = ?, original_price = ?, stock = ?, 
          status = ?, material = ?, description = ?, image_url = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    const deleteColors = db.prepare('DELETE FROM product_colors WHERE product_id = ?');
    const insertColor = db.prepare('INSERT INTO product_colors (product_id, color_name) VALUES (?, ?)');

    const transaction = db.transaction(() => {
      const result = updateProduct.run(
        productData.name,
        productData.category,
        productData.price,
        productData.original_price,
        productData.stock,
        productData.status,
        productData.material,
        productData.description,
        productData.image_url,
        id
      );

      // Update colors
      deleteColors.run(id);
      if (productData.colors && productData.colors.length > 0) {
        for (const color of productData.colors) {
          insertColor.run(id, color.trim());
        }
      }

      return result.changes;
    });

    return transaction();
  },

  delete: (id: number) => {
    const deleteProduct = db.prepare('DELETE FROM products WHERE id = ?');
    return deleteProduct.run(id).changes;
  },

  updateStock: (id: number, stock: number) => {
    const updateStock = db.prepare('UPDATE products SET stock = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    return updateStock.run(stock, id).changes;
  },

  updateStatus: (id: number, status: string) => {
    const updateStatus = db.prepare('UPDATE products SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    return updateStatus.run(status, id).changes;
  }
};

// Inventory repository (Phase 1)
export const inventoryRepo = {
  addMovement: (movement: { product_id: number; delta: number; type: string; reason?: string; ref_type?: string; ref_id?: number; }) => {
    const stmt = db.prepare(`
      INSERT INTO inventory_movements (product_id, delta, type, reason, ref_type, ref_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    return stmt.run(
      movement.product_id,
      movement.delta,
      movement.type,
      movement.reason || null,
      movement.ref_type || null,
      movement.ref_id || null
    );
  },
  listMovements: (params: { product_id?: number; limit?: number; offset?: number } = {}) => {
    const limit = params.limit && params.limit > 0 ? params.limit : 50;
    const offset = params.offset && params.offset > 0 ? params.offset : 0;
    if (params.product_id) {
      return db.prepare(`
        SELECT im.*, p.name as product_name
        FROM inventory_movements im
        JOIN products p ON p.id = im.product_id
        WHERE im.product_id = ?
        ORDER BY im.created_at DESC, im.id DESC
        LIMIT ? OFFSET ?
      `).all(params.product_id, limit, offset);
    }
    return db.prepare(`
      SELECT im.*, p.name as product_name
      FROM inventory_movements im
      JOIN products p ON p.id = im.product_id
      ORDER BY im.created_at DESC, im.id DESC
      LIMIT ? OFFSET ?
    `).all(limit, offset);
  },
  getLowStock: (threshold: number) => {
    return db.prepare(`
      SELECT id, name, stock, status, price, image_url FROM products
      WHERE stock <= ?
      ORDER BY stock ASC, name ASC
    `).all(threshold);
  }
};

// Suppliers repository
export const supplierRepo = {
  list: () => db.prepare(`SELECT * FROM suppliers WHERE is_active = 1 ORDER BY name ASC`).all(),
  create: (data: { name: string; contact_name?: string; phone?: string; email?: string; address?: string; notes?: string; }) => {
    const stmt = db.prepare(`
      INSERT INTO suppliers (name, contact_name, phone, email, address, notes)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(data.name, data.contact_name || null, data.phone || null, data.email || null, data.address || null, data.notes || null);
    return result.lastInsertRowid;
  }
};

// Receipts repository
export const receiptRepo = {
  createWithLines: (payload: { supplier_id?: number | null; reference?: string | null; notes?: string | null; date?: string | null; lines: Array<{ product_id: number; quantity: number; unit_cost?: number | null }> }) => {
    const tx = db.transaction(() => {
      const header = db.prepare(`
        INSERT INTO inventory_receipts (supplier_id, reference, notes, receipt_date)
        VALUES (?, ?, ?, ?)
      `).run(payload.supplier_id || null, payload.reference || null, payload.notes || null, payload.date || new Date().toISOString());
      const receiptId = Number(header.lastInsertRowid);

      const insertLine = db.prepare(`
        INSERT INTO inventory_receipt_lines (receipt_id, product_id, quantity, unit_cost)
        VALUES (?, ?, ?, ?)
      `);

      for (const line of payload.lines) {
        insertLine.run(receiptId, line.product_id, line.quantity, line.unit_cost || null);

        const prod = productRepo.getById(line.product_id) as any;
        if (!prod) throw new Error('Invalid product');
        const newStock = (prod.stock || 0) + line.quantity;
        productRepo.updateStock(line.product_id, newStock);
        inventoryRepo.addMovement({ product_id: line.product_id, delta: line.quantity, type: 'receipt', reason: 'goods receipt', ref_type: 'receipt', ref_id: receiptId });
      }

      return receiptId;
    });

    return tx();
  },
  list: () => {
    return db.prepare(`
      SELECT r.*, s.name as supplier_name,
             (SELECT COUNT(*) FROM inventory_receipt_lines l WHERE l.receipt_id = r.id) as line_count,
             (SELECT COALESCE(SUM(quantity),0) FROM inventory_receipt_lines l WHERE l.receipt_id = r.id) as total_qty
      FROM inventory_receipts r
      LEFT JOIN suppliers s ON s.id = r.supplier_id
      ORDER BY r.created_at DESC
    `).all();
  }
};

// User repository functions
export const userRepo = {
  getByEmail: (email: string) => {
    return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  },

  getById: (id: number) => {
    return db.prepare('SELECT id, email, first_name, last_name, phone, address, role, is_active, created_at FROM users WHERE id = ?').get(id);
  },

  create: (userData: any) => {
    const insert = db.prepare(`
      INSERT INTO users (email, password_hash, first_name, last_name, phone, address, role)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const result = insert.run(
      userData.email,
      userData.password_hash,
      userData.first_name,
      userData.last_name,
      userData.phone || null,
      userData.address || null,
      userData.role || 'customer'
    );
    return result.lastInsertRowid;
  },

  update: (id: number, userData: any) => {
    const update = db.prepare(`
      UPDATE users
      SET first_name = ?, last_name = ?, phone = ?, address = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    return update.run(userData.first_name, userData.last_name, userData.phone, userData.address, id);
  },

  updatePassword: (id: number, passwordHash: string) => {
    const update = db.prepare('UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    return update.run(passwordHash, id);
  }
};

// Cart repository functions
export const cartRepo = {
  getByUser: (userId: number) => {
    return db.prepare(`
      SELECT ci.*, p.name, p.price, p.image_url, p.stock
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.user_id = ?
    `).all(userId);
  },

  getBySession: (sessionId: string) => {
    return db.prepare(`
      SELECT ci.*, p.name, p.price, p.image_url, p.stock
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.session_id = ?
    `).all(sessionId);
  },

  addItem: (userId: number | null, productId: number, quantity: number, sessionId?: string) => {
    const insert = db.prepare(`
      INSERT INTO cart_items (user_id, product_id, quantity, session_id)
      VALUES (?, ?, ?, ?)
    `);
    return insert.run(userId, productId, quantity, sessionId || null);
  },

  updateQuantity: (id: number, quantity: number) => {
    const update = db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?');
    return update.run(quantity, id);
  },

  removeItem: (id: number) => {
    const remove = db.prepare('DELETE FROM cart_items WHERE id = ?');
    return remove.run(id);
  },

  clearCart: (userId: number) => {
    const clear = db.prepare('DELETE FROM cart_items WHERE user_id = ?');
    return clear.run(userId);
  }
};

// Discount codes repository
export const discountRepo = {
  getByCode: (code: string) => {
    return db.prepare('SELECT * FROM discount_codes WHERE code = ? AND is_active = true').get(code);
  },

  validateCode: (code: string, orderAmount: number) => {
    const discount = discountRepo.getByCode(code);
    if (!discount) return { valid: false, message: 'کد تخفیف نامعتبر است' };

    if (discount.expires_at && new Date(discount.expires_at) < new Date()) {
      return { valid: false, message: 'کد تخفیف منقض�� شده است' };
    }

    if (discount.max_uses && discount.used_count >= discount.max_uses) {
      return { valid: false, message: 'کد تخفیف حد مصرف خود را رسیده است' };
    }

    if (orderAmount < discount.min_order_amount) {
      return { valid: false, message: `حداقل مبلغ سف��رش ${discount.min_order_amount} تومان است` };
    }

    let discountAmount = 0;
    if (discount.type === 'percentage') {
      discountAmount = Math.round(orderAmount * (discount.value / 100));
    } else {
      discountAmount = discount.value;
    }

    return { valid: true, discount, discountAmount };
  },

  incrementUsage: (code: string) => {
    const update = db.prepare('UPDATE discount_codes SET used_count = used_count + 1 WHERE code = ?');
    return update.run(code);
  },

  getAll: () => {
    return db.prepare(`
      SELECT id, code, description, type, value, min_order_amount, max_uses, used_count, is_active, expires_at, created_at
      FROM discount_codes
      ORDER BY created_at DESC
    `).all();
  },

  create: (discountData: any) => {
    const insert = db.prepare(`
      INSERT INTO discount_codes (code, description, type, value, min_order_amount, max_uses, expires_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const result = insert.run(
      discountData.code,
      discountData.description,
      discountData.type,
      discountData.value,
      discountData.min_order_amount,
      discountData.max_uses,
      discountData.expires_at
    );
    return result.lastInsertRowid;
  },

  delete: (id: number) => {
    const deleteDiscount = db.prepare('DELETE FROM discount_codes WHERE id = ?');
    return deleteDiscount.run(id);
  }
};

// Seed initial data
export const seedDatabase = () => {
  const count = db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number };

  console.log(`📦 Found ${count.count} products in database`);

  if (count.count === 0) {
    console.log('🌱 Seeding database with initial products...');
    
    const products = [
      {
        name: 'پرده تاریک مخمل سرمه‌ای',
        category: 'blackout',
        price: 850000,
        original_price: 1200000,
        stock: 25,
        material: 'مخمل',
        description: 'پرده تاریک با کیفیت بالا برای اتاق خواب، کنترل کامل نور',
        image_url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
        colors: ['سرمه‌ای', 'طوسی', 'مشکی']
      },
      {
        name: 'پرده شفاف ساده سفید',
        category: 'sheer',
        price: 320000,
        original_price: null,
        stock: 15,
        material: 'ابریشم',
        description: 'پرد�� شفاف زیبا برای پذیرایی، نور ملایم و طراحی مدرن',
        image_url: 'https://images.unsplash.com/photo-1631889993959-41b4802bea8c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
        colors: ['سفید', 'کرم', 'طوسی روشن']
      },
      {
        name: 'پرده کلاس��ک طلایی',
        category: 'classic',
        price: 1200000,
        original_price: null,
        stock: 8,
        material: 'جکارد',
        description: 'پرده لوکس و کلاسیک برای فضاهای رسمی',
        image_url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
        colors: ['طلایی', 'برنزی']
      },
      {
        name: 'پرده مدرن هندسی',
        category: 'modern',
        price: 680000,
        original_price: 800000,
        stock: 20,
        material: 'پنبه',
        description: 'پرده با طرح هندسی مدرن، مناسب برای فضاهای معاصر',
        image_url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
        colors: ['طوسی', 'آبی', 'سبز']
      }
    ];

    products.forEach(product => {
      productRepo.create(product);
    });

    console.log('✅ Database seeded with initial products');
  }

  // Seed discount codes
  const discountCount = db.prepare('SELECT COUNT(*) as count FROM discount_codes').get() as { count: number };

  if (discountCount.count === 0) {
    console.log('🎟️ Seeding database with discount codes...');

    const discountCodes = [
      {
        code: 'WELCOME10',
        description: 'تخفیف ۱۰٪ برای کاربران جدید',
        type: 'percentage',
        value: 10,
        min_order_amount: 100000,
        max_uses: 100,
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days
      },
      {
        code: 'FREESHIP',
        description: 'ارسال رایگان',
        type: 'fixed',
        value: 50000,
        min_order_amount: 300000,
        max_uses: 50,
        expires_at: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString() // 60 days
      },
      {
        code: 'SUMMER25',
        description: 'تخفیف ویژه تابستان ۲۵٪',
        type: 'percentage',
        value: 25,
        min_order_amount: 500000,
        max_uses: 25,
        expires_at: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString() // 15 days
      }
    ];

    const insertDiscount = db.prepare(`
      INSERT INTO discount_codes (code, description, type, value, min_order_amount, max_uses, expires_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    discountCodes.forEach(discount => {
      insertDiscount.run(
        discount.code,
        discount.description,
        discount.type,
        discount.value,
        discount.min_order_amount,
        discount.max_uses,
        discount.expires_at
      );
    });

    console.log('✅ Database seeded with discount codes');

    // Seed menus - first insert parent menus
    const parentMenus = [
      {
        title: 'خانه',
        url: '/',
        parent_id: null,
        order_index: 1,
        icon: 'Home',
        active: true,
        target: '_self'
      },
      {
        title: 'محصولات',
        url: '/products',
        parent_id: null,
        order_index: 2,
        icon: 'ShoppingBag',
        active: true,
        target: '_self'
      },
      {
        title: 'تماس با ما',
        url: '/contact',
        parent_id: null,
        order_index: 3,
        icon: 'Phone',
        active: true,
        target: '_self'
      }
    ];

    const insertMenu = db.prepare(`
      INSERT OR IGNORE INTO menus (title, url, parent_id, order_index, icon, active, target)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    // Insert parent menus first
    parentMenus.forEach(menu => {
      insertMenu.run(
        menu.title,
        menu.url,
        menu.parent_id,
        menu.order_index,
        menu.icon,
        menu.active ? 1 : 0,
        menu.target
      );
    });

    // Then insert child menus
    const childMenus = [
      {
        title: 'پرده‌های تاریک',
        url: '/products?category=blackout',
        parent_id: 2, // محصولات parent menu ID
        order_index: 1,
        icon: '',
        active: true,
        target: '_self'
      },
      {
        title: 'پرده‌های شفاف',
        url: '/products?category=sheer',
        parent_id: 2, // محصولات parent menu ID
        order_index: 2,
        icon: '',
        active: true,
        target: '_self'
      }
    ];

    childMenus.forEach(menu => {
      insertMenu.run(
        menu.title,
        menu.url,
        menu.parent_id,
        menu.order_index,
        menu.icon,
        menu.active ? 1 : 0,
        menu.target
      );
    });

    console.log('✅ Database seeded with sample menus');
  }
};
