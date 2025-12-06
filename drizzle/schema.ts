import { decimal, int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, date, primaryKey } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ============ جداول إدارة المواد الخام ============

/**
 * جدول المواد الخام
 */
export const rawMaterials = mysqlTable("raw_materials", {
  id: varchar("id", { length: 36 }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull().unique(),
  unit: varchar("unit", { length: 50 }).notNull(),
  currentQuantity: decimal("current_quantity", { precision: 12, scale: 2 }).default("0"),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }).default("0"),
  weightedAvgCost: decimal("weighted_avg_cost", { precision: 10, scale: 2 }).default("0"),
  minimumThreshold: decimal("minimum_threshold", { precision: 12, scale: 2 }).default("0"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

export type RawMaterial = typeof rawMaterials.$inferSelect;
export type InsertRawMaterial = typeof rawMaterials.$inferInsert;

/**
 * جدول حركات المواد
 */
export const materialMovements = mysqlTable("material_movements", {
  id: varchar("id", { length: 36 }).primaryKey(),
  materialId: varchar("material_id", { length: 36 }).notNull(),
  movementType: mysqlEnum("movement_type", ["IN", "OUT"]).notNull(),
  quantity: decimal("quantity", { precision: 12, scale: 2 }).notNull(),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }).default("0"),
  totalCost: decimal("total_cost", { precision: 12, scale: 2 }).default("0"),
  referenceType: varchar("reference_type", { length: 50 }).notNull(),
  referenceId: varchar("reference_id", { length: 36 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export type MaterialMovement = typeof materialMovements.$inferSelect;
export type InsertMaterialMovement = typeof materialMovements.$inferInsert;

/**
 * جدول سجل المخزون التاريخي
 */
export const materialStockHistory = mysqlTable("material_stock_history", {
  id: varchar("id", { length: 36 }).primaryKey(),
  materialId: varchar("material_id", { length: 36 }).notNull(),
  quantityAtDate: decimal("quantity_at_date", { precision: 12, scale: 2 }).notNull(),
  date: date("date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export type MaterialStockHistory = typeof materialStockHistory.$inferSelect;
export type InsertMaterialStockHistory = typeof materialStockHistory.$inferInsert;

// ============ جداول الخلطات ============

/**
 * جدول الخلطات
 */
export const mixtures = mysqlTable("mixtures", {
  id: varchar("id", { length: 36 }).primaryKey(),
  mixtureCode: varchar("mixture_code", { length: 50 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  mixtureType: mysqlEnum("mixture_type", ["READY_MADE", "CUSTOM_ORDER"]).default("CUSTOM_ORDER"),
  customerId: varchar("customer_id", { length: 36 }),
  productionDate: date("production_date").notNull(),
  outputQuantity: decimal("output_quantity", { precision: 12, scale: 2 }).notNull(),
  outputUnit: varchar("output_unit", { length: 50 }).notNull(),
  totalInputCost: decimal("total_input_cost", { precision: 12, scale: 2 }).default("0"),
  profitMarginPercent: decimal("profit_margin_percent", { precision: 5, scale: 2 }).default("0"),
  salePrice: decimal("sale_price", { precision: 12, scale: 2 }).default("0"),
  status: mysqlEnum("status", ["PLANNED", "EXECUTED", "SOLD", "CANCELLED"]).default("PLANNED"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

export type Mixture = typeof mixtures.$inferSelect;
export type InsertMixture = typeof mixtures.$inferInsert;

/**
 * جدول مكونات الخلطة
 */
export const mixtureComponents = mysqlTable("mixture_components", {
  id: varchar("id", { length: 36 }).primaryKey(),
  mixtureId: varchar("mixture_id", { length: 36 }).notNull(),
  materialId: varchar("material_id", { length: 36 }).notNull(),
  quantityRequired: decimal("quantity_required", { precision: 12, scale: 2 }).notNull(),
  unitCost: decimal("unit_cost", { precision: 10, scale: 2 }).default("0"),
  totalCost: decimal("total_cost", { precision: 12, scale: 2 }).default("0"),
  notes: text("notes"),
});

export type MixtureComponent = typeof mixtureComponents.$inferSelect;
export type InsertMixtureComponent = typeof mixtureComponents.$inferInsert;

// ============ جداول الزبائن ============

/**
 * جدول الزبائن
 */
export const customers = mysqlTable("customers", {
  id: varchar("id", { length: 36 }).primaryKey(),
  customerCode: varchar("customer_code", { length: 50 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 255 }),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  country: varchar("country", { length: 100 }),
  taxId: varchar("tax_id", { length: 50 }),
  notes: text("notes"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = typeof customers.$inferInsert;

// ============ جداول المبيعات والفواتير ============

/**
 * جدول المبيعات
 */
export const sales = mysqlTable("sales", {
  id: varchar("id", { length: 36 }).primaryKey(),
  saleCode: varchar("sale_code", { length: 50 }).notNull().unique(),
  customerId: varchar("customer_id", { length: 36 }).notNull(),
  saleDate: date("sale_date").notNull(),
  totalCost: decimal("total_cost", { precision: 12, scale: 2 }).default("0"),
  totalPrice: decimal("total_price", { precision: 12, scale: 2 }).default("0"),
  taxAmount: decimal("tax_amount", { precision: 12, scale: 2 }).default("0"),
  finalTotal: decimal("final_total", { precision: 12, scale: 2 }).default("0"),
  status: mysqlEnum("status", ["PENDING", "COMPLETED", "CANCELLED"]).default("PENDING"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

export type Sale = typeof sales.$inferSelect;
export type InsertSale = typeof sales.$inferInsert;

/**
 * جدول بنود المبيعات
 */
export const saleItems = mysqlTable("sale_items", {
  id: varchar("id", { length: 36 }).primaryKey(),
  saleId: varchar("sale_id", { length: 36 }).notNull(),
  mixtureId: varchar("mixture_id", { length: 36 }).notNull(),
  quantity: decimal("quantity", { precision: 12, scale: 2 }).notNull(),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }).notNull(),
  totalPrice: decimal("total_price", { precision: 12, scale: 2 }).default("0"),
  notes: text("notes"),
});

export type SaleItem = typeof saleItems.$inferSelect;
export type InsertSaleItem = typeof saleItems.$inferInsert;

/**
 * جدول الفواتير
 */
export const invoices = mysqlTable("invoices", {
  id: varchar("id", { length: 36 }).primaryKey(),
  invoiceNumber: varchar("invoice_number", { length: 50 }).notNull().unique(),
  saleId: varchar("sale_id", { length: 36 }).notNull(),
  invoiceDate: date("invoice_date").notNull(),
  dueDate: date("due_date"),
  subtotal: decimal("subtotal", { precision: 12, scale: 2 }).notNull(),
  taxRate: decimal("tax_rate", { precision: 5, scale: 2 }).default("0"),
  taxAmount: decimal("tax_amount", { precision: 12, scale: 2 }).default("0"),
  totalAmount: decimal("total_amount", { precision: 12, scale: 2 }).notNull(),
  paymentStatus: mysqlEnum("payment_status", ["UNPAID", "PARTIAL", "PAID"]).default("UNPAID"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export type Invoice = typeof invoices.$inferSelect;
export type InsertInvoice = typeof invoices.$inferInsert;

// ============ جداول المصروفات ============

/**
 * جدول فئات المصروفات
 */
export const expenseCategories = mysqlTable("expense_categories", {
  id: varchar("id", { length: 36 }).primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  description: text("description"),
  isActive: boolean("is_active").default(true),
});

export type ExpenseCategory = typeof expenseCategories.$inferSelect;
export type InsertExpenseCategory = typeof expenseCategories.$inferInsert;

/**
 * جدول المصروفات
 */
export const expenses = mysqlTable("expenses", {
  id: varchar("id", { length: 36 }).primaryKey(),
  expenseCode: varchar("expense_code", { length: 50 }).notNull().unique(),
  categoryId: varchar("category_id", { length: 36 }).notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  expenseDate: date("expense_date").notNull(),
  description: text("description"),
  paymentMethod: varchar("payment_method", { length: 50 }).default("CASH"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export type Expense = typeof expenses.$inferSelect;
export type InsertExpense = typeof expenses.$inferInsert;

// ============ جداول الإعدادات ============

/**
 * جدول إعدادات النظام
 */
export const systemSettings = mysqlTable("system_settings", {
  id: varchar("id", { length: 36 }).primaryKey(),
  settingKey: varchar("setting_key", { length: 100 }).notNull().unique(),
  settingValue: text("setting_value"),
  description: text("description"),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

export type SystemSetting = typeof systemSettings.$inferSelect;
export type InsertSystemSetting = typeof systemSettings.$inferInsert;


// ============ جدول سجل التدقيق (Audit Log) ============

/**
 * جدول سجل التدقيق - لتسجيل جميع عمليات الحذف والتعديل
 */
export const auditLogs = mysqlTable("audit_logs", {
  id: varchar("id", { length: 36 }).primaryKey(),
  userId: varchar("user_id", { length: 64 }).notNull(),
  action: varchar("action", { length: 50 }).notNull(), // CREATE, UPDATE, DELETE
  tableName: varchar("table_name", { length: 100 }).notNull(),
  recordId: varchar("record_id", { length: 36 }).notNull(),
  oldData: text("old_data"), // JSON string
  newData: text("new_data"), // JSON string
  description: text("description"),
  ipAddress: varchar("ip_address", { length: 45 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = typeof auditLogs.$inferInsert;

