import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { initDatabase, seedDatabase } from "./database";
import {
  getAllProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  updateProductStatus,
  updateProductStock,
  importProducts
} from "./routes/products";
import {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  logout,
  authenticateUser,
  requireAdmin
} from "./routes/auth";
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart
} from "./routes/cart";
import {
  createOrder,
  getUserOrders,
  getAllOrders,
  getOrder,
  updateOrderStatus
} from "./routes/orders";
import {
  validateDiscount,
  applyDiscount,
  getAllDiscounts,
  createDiscount,
  deleteDiscount
} from "./routes/discount";
import {
  createDefaultAdmin,
  resetAdminPassword,
  checkAdminStatus
} from "./routes/setup";
import contentRoutes from "./routes/content";
import { getStock, getMovements, adjustStock, getLowStock, listSuppliers, createSupplier, listReceipts, createReceipt } from "./routes/inventory";

export function createServer() {
  const app = express();

  // Initialize database
  initDatabase();
  seedDatabase();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // Setup routes (for initial admin creation)
  app.post("/api/setup/admin", createDefaultAdmin);
  app.post("/api/setup/reset-admin", resetAdminPassword);
  app.get("/api/setup/status", checkAdminStatus);

  // Authentication routes
  app.post("/api/auth/register", register);
  app.post("/api/auth/login", login);
  app.get("/api/auth/profile", authenticateUser, getProfile);
  app.put("/api/auth/profile", authenticateUser, updateProfile);
  app.post("/api/auth/change-password", authenticateUser, changePassword);
  app.post("/api/auth/logout", logout);

  // Cart routes
  app.get("/api/cart", getCart);
  app.post("/api/cart", addToCart);
  app.put("/api/cart/:id", updateCartItem);
  app.delete("/api/cart/:id", removeFromCart);
  app.delete("/api/cart", authenticateUser, clearCart);

  // Order routes
  app.post("/api/orders", authenticateUser, createOrder);
  app.get("/api/orders", authenticateUser, getUserOrders);
  app.get("/api/orders/all", authenticateUser, requireAdmin, getAllOrders);
  app.get("/api/orders/:id", authenticateUser, getOrder);
  app.patch("/api/orders/:id/status", authenticateUser, requireAdmin, updateOrderStatus);

  // Discount routes
  app.post("/api/discount/validate", validateDiscount);
  app.post("/api/discount/apply", applyDiscount);
  app.get("/api/discount", authenticateUser, requireAdmin, getAllDiscounts);
  app.post("/api/discount", authenticateUser, requireAdmin, createDiscount);
  app.delete("/api/discount/:id", authenticateUser, requireAdmin, deleteDiscount);

  // Products API routes
  app.get("/api/products", getAllProducts);
  app.get("/api/products/:id", getProduct);
  app.post("/api/products", authenticateUser, requireAdmin, createProduct);
  app.post("/api/products/import", authenticateUser, requireAdmin, importProducts);
  app.put("/api/products/:id", authenticateUser, requireAdmin, updateProduct);
  app.delete("/api/products/:id", authenticateUser, requireAdmin, deleteProduct);
  app.patch("/api/products/:id/status", authenticateUser, requireAdmin, updateProductStatus);
  app.patch("/api/products/:id/stock", authenticateUser, requireAdmin, updateProductStock);

  // Inventory routes (Phase 1 + 1.5)
  app.get("/api/inventory/stock", authenticateUser, requireAdmin, getStock);
  app.get("/api/inventory/movements", authenticateUser, requireAdmin, getMovements);
  app.post("/api/inventory/adjust", authenticateUser, requireAdmin, adjustStock);
  app.get("/api/inventory/low-stock", authenticateUser, requireAdmin, getLowStock);
  app.get("/api/inventory/suppliers", authenticateUser, requireAdmin, listSuppliers);
  app.post("/api/inventory/suppliers", authenticateUser, requireAdmin, createSupplier);
  app.get("/api/inventory/receipts", authenticateUser, requireAdmin, listReceipts);
  app.post("/api/inventory/receipts", authenticateUser, requireAdmin, createReceipt);

  // Content management routes
  app.use("/api/content", authenticateUser, requireAdmin, contentRoutes);

  return app;
}
