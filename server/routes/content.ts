import { Router } from 'express';
import Database from 'better-sqlite3';
import path from 'path';

const router = Router();
const db = new Database(path.join(process.cwd(), 'data.db'));

// Initialize content tables if they don't exist
const initContentTables = () => {
  try {
    // Site settings table
    db.exec(`
      CREATE TABLE IF NOT EXISTS site_settings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        key TEXT UNIQUE NOT NULL,
        value TEXT NOT NULL,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Pages table
    db.exec(`
      CREATE TABLE IF NOT EXISTS pages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        slug TEXT UNIQUE NOT NULL,
        content TEXT,
        type TEXT DEFAULT 'custom',
        status TEXT DEFAULT 'draft',
        seo_title TEXT,
        seo_description TEXT,
        show_in_menu BOOLEAN DEFAULT 0,
        menu_order INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // FAQ table
    db.exec(`
      CREATE TABLE IF NOT EXISTS faqs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        question TEXT NOT NULL,
        answer TEXT NOT NULL,
        category TEXT DEFAULT 'general',
        order_index INTEGER DEFAULT 0,
        active BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Homepage content table
    db.exec(`
      CREATE TABLE IF NOT EXISTS homepage_content (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL, -- 'slide', 'section'
        title TEXT,
        subtitle TEXT,
        content TEXT,
        image_url TEXT,
        cta_text TEXT,
        accent_color TEXT,
        order_index INTEGER DEFAULT 0,
        active BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Menus table
    db.exec(`
      CREATE TABLE IF NOT EXISTS menus (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        url TEXT,
        parent_id INTEGER DEFAULT NULL,
        order_index INTEGER DEFAULT 0,
        icon TEXT,
        active BOOLEAN DEFAULT 1,
        target TEXT DEFAULT '_self',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (parent_id) REFERENCES menus(id) ON DELETE CASCADE
      )
    `);

    // Messages table
    db.exec(`
      CREATE TABLE IF NOT EXISTS contact_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT,
        subject TEXT NOT NULL,
        message TEXT NOT NULL,
        type TEXT DEFAULT 'contact',
        status TEXT DEFAULT 'new',
        priority TEXT DEFAULT 'medium',
        source TEXT DEFAULT 'website',
        reply TEXT,
        replied_at DATETIME,
        starred BOOLEAN DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Email templates table
    db.exec(`
      CREATE TABLE IF NOT EXISTS email_templates (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        subject TEXT NOT NULL,
        content TEXT NOT NULL,
        type TEXT DEFAULT 'custom',
        active BOOLEAN DEFAULT 1,
        variables TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log('✅ Content tables initialized');
  } catch (error) {
    console.error('❌ Error initializing content tables:', error);
  }
};

initContentTables();

// Site Settings Routes
router.get('/site-settings', (req, res) => {
  try {
    const settings = db.prepare('SELECT * FROM site_settings').all();
    const settingsObj = settings.reduce((acc: any, setting: any) => {
      try {
        acc[setting.key] = JSON.parse(setting.value);
      } catch {
        acc[setting.key] = setting.value;
      }
      return acc;
    }, {});
    res.json(settingsObj);
  } catch (error) {
    console.error('Error fetching site settings:', error);
    res.status(500).json({ error: 'خطا در دریافت تنظیمات' });
  }
});

router.post('/site-settings', (req, res) => {
  try {
    const settings = req.body;
    
    db.transaction(() => {
      for (const [key, value] of Object.entries(settings)) {
        const valueStr = typeof value === 'object' ? JSON.stringify(value) : String(value);
        db.prepare(`
          INSERT OR REPLACE INTO site_settings (key, value, updated_at) 
          VALUES (?, ?, CURRENT_TIMESTAMP)
        `).run(key, valueStr);
      }
    })();

    res.json({ message: 'تنظیمات با موفقیت ذخیره شد' });
  } catch (error) {
    console.error('Error saving site settings:', error);
    res.status(500).json({ error: 'خطا در ذخیره تنظیمات' });
  }
});

// Pages Routes
router.get('/pages', (req, res) => {
  try {
    const pages = db.prepare('SELECT * FROM pages ORDER BY menu_order ASC').all();
    res.json(pages);
  } catch (error) {
    console.error('Error fetching pages:', error);
    res.status(500).json({ error: 'خطا در دریافت صفحات' });
  }
});

router.post('/pages', (req, res) => {
  try {
    const { title, slug, content, type, status, seo_title, seo_description, show_in_menu, menu_order } = req.body;
    
    const result = db.prepare(`
      INSERT INTO pages (title, slug, content, type, status, seo_title, seo_description, show_in_menu, menu_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(title, slug, content, type, status, seo_title, seo_description, show_in_menu ? 1 : 0, menu_order);

    res.json({ id: result.lastInsertRowid, message: 'صفحه با موفقیت ایجاد شد' });
  } catch (error) {
    console.error('Error creating page:', error);
    res.status(500).json({ error: 'خطا در ایجاد صفحه' });
  }
});

router.put('/pages/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { title, slug, content, type, status, seo_title, seo_description, show_in_menu, menu_order } = req.body;
    
    db.prepare(`
      UPDATE pages 
      SET title = ?, slug = ?, content = ?, type = ?, status = ?, 
          seo_title = ?, seo_description = ?, show_in_menu = ?, menu_order = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(title, slug, content, type, status, seo_title, seo_description, show_in_menu ? 1 : 0, menu_order, id);

    res.json({ message: 'صفحه با موفقیت بروزرسانی شد' });
  } catch (error) {
    console.error('Error updating page:', error);
    res.status(500).json({ error: 'خطا در بروزرسانی صفحه' });
  }
});

router.delete('/pages/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM pages WHERE id = ?').run(id);
    res.json({ message: 'صفحه با موفقیت حذف شد' });
  } catch (error) {
    console.error('Error deleting page:', error);
    res.status(500).json({ error: 'خطا در حذف صفحه' });
  }
});

// FAQ Routes
router.get('/faqs', (req, res) => {
  try {
    const faqs = db.prepare('SELECT * FROM faqs ORDER BY order_index ASC').all();
    res.json(faqs);
  } catch (error) {
    console.error('Error fetching FAQs:', error);
    res.status(500).json({ error: 'خطا در دریافت سوالات متداول' });
  }
});

router.post('/faqs', (req, res) => {
  try {
    const { question, answer, category, order_index, active } = req.body;
    
    const result = db.prepare(`
      INSERT INTO faqs (question, answer, category, order_index, active)
      VALUES (?, ?, ?, ?, ?)
    `).run(question, answer, category, order_index, active ? 1 : 0);

    res.json({ id: result.lastInsertRowid, message: 'سوال متداول با موفقیت ایجاد شد' });
  } catch (error) {
    console.error('Error creating FAQ:', error);
    res.status(500).json({ error: 'خطا در ایجاد سوال متداول' });
  }
});

router.put('/faqs/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { question, answer, category, order_index, active } = req.body;
    
    db.prepare(`
      UPDATE faqs 
      SET question = ?, answer = ?, category = ?, order_index = ?, active = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(question, answer, category, order_index, active ? 1 : 0, id);

    res.json({ message: 'سوال متداول با موفقیت بروزرسانی شد' });
  } catch (error) {
    console.error('Error updating FAQ:', error);
    res.status(500).json({ error: 'خطا در بروزرسانی سوال متداول' });
  }
});

router.delete('/faqs/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM faqs WHERE id = ?').run(id);
    res.json({ message: 'سوال متداول با موفقیت حذف شد' });
  } catch (error) {
    console.error('Error deleting FAQ:', error);
    res.status(500).json({ error: 'خطا در حذف سوال متداول' });
  }
});

// Homepage Content Routes
router.get('/homepage-content', (req, res) => {
  try {
    const content = db.prepare('SELECT * FROM homepage_content ORDER BY order_index ASC').all();
    res.json(content);
  } catch (error) {
    console.error('Error fetching homepage content:', error);
    res.status(500).json({ error: 'خطا در دریافت محتوای صفحه اصلی' });
  }
});

router.post('/homepage-content', (req, res) => {
  try {
    const { type, title, subtitle, content, image_url, cta_text, accent_color, order_index, active } = req.body;
    
    const result = db.prepare(`
      INSERT INTO homepage_content (type, title, subtitle, content, image_url, cta_text, accent_color, order_index, active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(type, title, subtitle, content, image_url, cta_text, accent_color, order_index, active ? 1 : 0);

    res.json({ id: result.lastInsertRowid, message: 'محتوا با موفقیت ایجاد شد' });
  } catch (error) {
    console.error('Error creating homepage content:', error);
    res.status(500).json({ error: 'خطا در ایجاد محتوا' });
  }
});

router.put('/homepage-content/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { type, title, subtitle, content, image_url, cta_text, accent_color, order_index, active } = req.body;
    
    db.prepare(`
      UPDATE homepage_content 
      SET type = ?, title = ?, subtitle = ?, content = ?, image_url = ?, 
          cta_text = ?, accent_color = ?, order_index = ?, active = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(type, title, subtitle, content, image_url, cta_text, accent_color, order_index, active ? 1 : 0, id);

    res.json({ message: 'محتوا با موفقیت بروزرسانی شد' });
  } catch (error) {
    console.error('Error updating homepage content:', error);
    res.status(500).json({ error: 'خطا در بروزرسانی محتوا' });
  }
});

// Menus Routes
router.get('/menus', (req, res) => {
  try {
    const menus = db.prepare(`
      SELECT m.*, 
             (SELECT COUNT(*) FROM menus WHERE parent_id = m.id) as children_count
      FROM menus m 
      ORDER BY m.parent_id ASC, m.order_index ASC
    `).all();
    
    // Convert to tree structure
    const menuTree = buildMenuTree(menus);
    res.json(menuTree);
  } catch (error) {
    console.error('Error fetching menus:', error);
    res.status(500).json({ error: 'خطا در دریافت منوها' });
  }
});

router.post('/menus', (req, res) => {
  try {
    const { title, url, parent_id, order_index, icon, active, target } = req.body;
    
    const result = db.prepare(`
      INSERT INTO menus (title, url, parent_id, order_index, icon, active, target)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(title, url, parent_id || null, order_index, icon, active ? 1 : 0, target);

    res.json({ id: result.lastInsertRowid, message: 'منو با موفقیت ایجاد شد' });
  } catch (error) {
    console.error('Error creating menu:', error);
    res.status(500).json({ error: 'خطا در ایجاد منو' });
  }
});

router.put('/menus/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { title, url, parent_id, order_index, icon, active, target } = req.body;
    
    db.prepare(`
      UPDATE menus 
      SET title = ?, url = ?, parent_id = ?, order_index = ?, icon = ?, active = ?, target = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(title, url, parent_id || null, order_index, icon, active ? 1 : 0, target, id);

    res.json({ message: 'منو با موفقیت بروزرسانی شد' });
  } catch (error) {
    console.error('Error updating menu:', error);
    res.status(500).json({ error: 'خطا در بروزرسانی منو' });
  }
});

router.delete('/menus/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    // Delete children first
    db.prepare('DELETE FROM menus WHERE parent_id = ?').run(id);
    // Then delete the menu itself
    db.prepare('DELETE FROM menus WHERE id = ?').run(id);
    
    res.json({ message: 'منو با موفقیت حذف شد' });
  } catch (error) {
    console.error('Error deleting menu:', error);
    res.status(500).json({ error: 'خطا در حذف منو' });
  }
});

// Messages Routes
router.get('/messages', (req, res) => {
  try {
    const messages = db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC').all();
    res.json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: 'خطا در دریافت پیام‌ها' });
  }
});

router.post('/messages', (req, res) => {
  try {
    const { name, email, phone, subject, message, type, status, priority, source } = req.body;

    const result = db.prepare(`
      INSERT INTO contact_messages (name, email, phone, subject, message, type, status, priority, source)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(name, email, phone, subject, message, type || 'contact', status || 'new', priority || 'medium', source || 'website');

    res.json({ id: result.lastInsertRowid, message: 'پیام با موفقیت ذخیره شد' });
  } catch (error) {
    console.error('Error creating message:', error);
    res.status(500).json({ error: 'خطا در ذخیره پیام' });
  }
});

router.put('/messages/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { status, reply, starred } = req.body;

    db.prepare(`
      UPDATE contact_messages
      SET status = ?, reply = ?, replied_at = ?, starred = ?,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(status, reply, reply ? new Date().toISOString() : null, starred ? 1 : 0, id);

    res.json({ message: 'پیام با موفقیت بروزرسانی شد' });
  } catch (error) {
    console.error('Error updating message:', error);
    res.status(500).json({ error: 'خطا در بروزرسانی پیام' });
  }
});

// Email Templates Routes
router.get('/email-templates', (req, res) => {
  try {
    const templates = db.prepare('SELECT * FROM email_templates ORDER BY created_at DESC').all();
    res.json(templates);
  } catch (error) {
    console.error('Error fetching email templates:', error);
    res.status(500).json({ error: 'خطا در دریافت قالب‌های ایمیل' });
  }
});

router.post('/email-templates', (req, res) => {
  try {
    const { name, subject, content, type, active, variables } = req.body;

    const result = db.prepare(`
      INSERT INTO email_templates (name, subject, content, type, active, variables)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(name, subject, content, type || 'custom', active ? 1 : 0, JSON.stringify(variables || []));

    res.json({ id: result.lastInsertRowid, message: 'قالب ایمیل با موفقیت ایجاد شد' });
  } catch (error) {
    console.error('Error creating email template:', error);
    res.status(500).json({ error: 'خطا در ایجاد قالب ایمیل' });
  }
});

// Helper function to build menu tree
function buildMenuTree(menus: any[], parentId: number | null = null): any[] {
  return menus
    .filter(menu => menu.parent_id === parentId)
    .map(menu => ({
      ...menu,
      children: buildMenuTree(menus, menu.id)
    }));
}

export default router;
