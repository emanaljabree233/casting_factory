import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, RawMaterial, InsertRawMaterial, rawMaterials, MaterialMovement, InsertMaterialMovement, materialMovements, MaterialStockHistory, InsertMaterialStockHistory, materialStockHistory, Mixture, InsertMixture, mixtures, MixtureComponent, InsertMixtureComponent, mixtureComponents, Customer, InsertCustomer, customers, Sale, InsertSale, sales, SaleItem, InsertSaleItem, saleItems, Invoice, InsertInvoice, invoices, Expense, InsertExpense, expenses, ExpenseCategory, InsertExpenseCategory, expenseCategories, SystemSetting, InsertSystemSetting, systemSettings, AuditLog, InsertAuditLog, auditLogs } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ Raw Materials Queries ============

export async function getRawMaterials() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(rawMaterials).where(eq(rawMaterials.isActive, true));
}

export async function getRawMaterialById(id: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(rawMaterials).where(eq(rawMaterials.id, id)).limit(1);
  return result[0];
}

export async function createRawMaterial(material: InsertRawMaterial) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(rawMaterials).values(material);
}

export async function updateRawMaterial(id: string, updates: Partial<InsertRawMaterial>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(rawMaterials).set(updates).where(eq(rawMaterials.id, id));
}

// ============ Material Movements Queries ============

export async function createMaterialMovement(movement: InsertMaterialMovement) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(materialMovements).values(movement);
}

export async function getMaterialMovements(materialId: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(materialMovements).where(eq(materialMovements.materialId, materialId));
}

// ============ Mixtures Queries ============

export async function getMixtures() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(mixtures);
}

export async function getMixtureById(id: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(mixtures).where(eq(mixtures.id, id)).limit(1);
  return result[0];
}

export async function createMixture(mixture: InsertMixture) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(mixtures).values(mixture);
}

export async function updateMixture(id: string, updates: Partial<InsertMixture>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(mixtures).set(updates).where(eq(mixtures.id, id));
}

// ============ Mixture Components Queries ============

export async function createMixtureComponent(component: InsertMixtureComponent) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(mixtureComponents).values(component);
}

export async function getMixtureComponents(mixtureId: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(mixtureComponents).where(eq(mixtureComponents.mixtureId, mixtureId));
}

// ============ Customers Queries ============

export async function getCustomers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(customers).where(eq(customers.isActive, true));
}

export async function getCustomerById(id: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(customers).where(eq(customers.id, id)).limit(1);
  return result[0];
}

export async function createCustomer(customer: InsertCustomer) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(customers).values(customer);
}

export async function updateCustomer(id: string, updates: Partial<InsertCustomer>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(customers).set(updates).where(eq(customers.id, id));
}

// ============ Sales Queries ============

export async function getSales() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(sales);
}

export async function getSaleById(id: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(sales).where(eq(sales.id, id)).limit(1);
  return result[0];
}

export async function createSale(sale: InsertSale) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(sales).values(sale);
}

export async function updateSale(id: string, updates: Partial<InsertSale>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(sales).set(updates).where(eq(sales.id, id));
}

// ============ Sale Items Queries ============

export async function createSaleItem(item: InsertSaleItem) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(saleItems).values(item);
}

export async function getSaleItems(saleId: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(saleItems).where(eq(saleItems.saleId, saleId));
}

// ============ Invoices Queries ============

export async function getInvoices() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(invoices);
}

export async function getInvoiceById(id: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(invoices).where(eq(invoices.id, id)).limit(1);
  return result[0];
}

export async function createInvoice(invoice: InsertInvoice) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(invoices).values(invoice);
}

export async function updateInvoice(id: string, updates: Partial<InsertInvoice>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(invoices).set(updates).where(eq(invoices.id, id));
}

// ============ Expenses Queries ============

export async function getExpenses() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(expenses);
}

export async function getExpenseById(id: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(expenses).where(eq(expenses.id, id)).limit(1);
  return result[0];
}

export async function createExpense(expense: InsertExpense) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(expenses).values(expense);
}

export async function getExpenseCategories() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(expenseCategories).where(eq(expenseCategories.isActive, true));
}

export async function createExpenseCategory(category: InsertExpenseCategory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(expenseCategories).values(category);
}

// ============ System Settings Queries ============

export async function getSystemSetting(key: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(systemSettings).where(eq(systemSettings.settingKey, key)).limit(1);
  return result[0]?.settingValue;
}

export async function setSystemSetting(key: string, value: string, description?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await db.select().from(systemSettings).where(eq(systemSettings.settingKey, key)).limit(1);
  if (existing.length > 0) {
    await db.update(systemSettings).set({ settingValue: value, description }).where(eq(systemSettings.settingKey, key));
  } else {
    const id = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    await db.insert(systemSettings).values({ id, settingKey: key, settingValue: value, description });
  }
}



// ============ Audit Log Queries ============

export async function createAuditLog(auditLog: InsertAuditLog): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(auditLogs).values(auditLog);
}

export async function getAuditLogs() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(auditLogs);
}

export async function getAuditLogsByUser(userId: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(auditLogs).where(eq(auditLogs.userId, userId));
}

export async function getAuditLogsByTable(tableName: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(auditLogs).where(eq(auditLogs.tableName, tableName));
}

export async function getAuditLogsByRecord(tableName: string, recordId: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(auditLogs)
    .where(and(eq(auditLogs.tableName, tableName), eq(auditLogs.recordId, recordId)));
}

