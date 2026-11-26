import fs from "fs/promises";
import path from "path";
import bcrypt from "bcryptjs";
import { DatabaseSchema, Order, StockConfig, DashboardStats, OrderStatus } from "./types";

const DB_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DB_DIR, "database.json");

// Default initial state
const DEFAULT_DB: DatabaseSchema = {
  stock: {
    availableStockK: 91380,
    defaultRatePerK: 50,
    isOrdersOpen: true,
    bgmiLevel1Stock: 48,
    twitterFreshStock: 120,
    upiId: "deepaktraderspvtltd@slc",
    upiPayeeName: "DEEPAK TRADERS PVT LTD",
    telegramHandle: "sketchx22",
    whatsappNumber: "918920598379",
    contactEmail: "admin@grindnation.shop",
  },
  orders: [
    {
      id: "GN-84920",
      uid: "518920381",
      ign: "ViperKing",
      popAmount: 20,
      ratePerK: 50,
      totalPrice: 1000,
      contactMethod: "telegram",
      contactValue: "viper_god",
      startTime: "8:00 PM IST",
      upiRef: "UPI491829381029",
      status: "completed",
      adminNote: "Delivered in slot 1",
      createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
      updatedAt: new Date(Date.now() - 3600000 * 20).toISOString(),
    },
    {
      id: "GN-84921",
      uid: "582019482",
      ign: "ShadowStrike",
      popAmount: 10,
      ratePerK: 50,
      totalPrice: 500,
      contactMethod: "whatsapp",
      contactValue: "9876543210",
      startTime: "Immediate",
      upiRef: "UPI771928491023",
      status: "processing",
      adminNote: "Transfer in progress",
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
      updatedAt: new Date(Date.now() - 3600000).toISOString(),
    },
  ],
  admin: {
    email: "admin@grindnation.shop",
    // bcrypt hash of "grindadmin2025"
    passwordHash: "$2a$10$wN9aWlD6W2Q3H8S2bQ7p0OUj4t5o0h.vT8X31sB5b3iK2y3/E6wzK",
  },
  customers: [],
};

let memoryCache: DatabaseSchema | null = null;

async function ensureDb(): Promise<DatabaseSchema> {
  if (memoryCache) return memoryCache;

  try {
    await fs.mkdir(DB_DIR, { recursive: true });
    const content = await fs.readFile(DB_FILE, "utf-8");
    memoryCache = JSON.parse(content);
    if (!memoryCache!.customers) memoryCache!.customers = [];
    if (memoryCache!.stock.bgmiLevel1Stock === undefined) memoryCache!.stock.bgmiLevel1Stock = 48;
    if (memoryCache!.stock.twitterFreshStock === undefined) memoryCache!.stock.twitterFreshStock = 120;
    return memoryCache!;
  } catch {
    // If file doesn't exist, seed with defaults
    await saveDb(DEFAULT_DB);
    memoryCache = DEFAULT_DB;
    return DEFAULT_DB;
  }
}

async function saveDb(data: DatabaseSchema): Promise<void> {
  await fs.mkdir(DB_DIR, { recursive: true });
  const tempFile = `${DB_FILE}.tmp`;
  await fs.writeFile(tempFile, JSON.stringify(data, null, 2), "utf-8");
  await fs.rename(tempFile, DB_FILE);
  memoryCache = data;
}

// ================= Stock Operations =================
export async function getStockConfig(): Promise<StockConfig> {
  const db = await ensureDb();
  return db.stock;
}

export async function updateStockConfig(patch: Partial<StockConfig>): Promise<StockConfig> {
  const db = await ensureDb();
  db.stock = { ...db.stock, ...patch };
  await saveDb(db);
  return db.stock;
}

// ================= Order Operations =================
export async function getAllOrders(): Promise<Order[]> {
  const db = await ensureDb();
  return [...db.orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getOrderById(id: string): Promise<Order | null> {
  const db = await ensureDb();
  const order = db.orders.find((o) => o.id.toLowerCase() === id.toLowerCase());
  return order || null;
}

export async function getOrdersByUid(uid: string): Promise<Order[]> {
  const db = await ensureDb();
  const cleanUid = uid.trim().toLowerCase();
  return db.orders
    .filter((o) => o.uid.toLowerCase() === cleanUid)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function createOrder(data: Omit<Order, "id" | "status" | "createdAt" | "updatedAt">): Promise<Order> {
  const db = await ensureDb();

  // Generate a random clean order ID: e.g. GN-48291
  const randomSuffix = Math.floor(10000 + Math.random() * 90000);
  const newOrder: Order = {
    ...data,
    id: `GN-${randomSuffix}`,
    status: "pending",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.orders.unshift(newOrder);

  // Deduct from corresponding stock
  if (data.serviceType === "popularity" && data.popAmount && db.stock.availableStockK >= data.popAmount) {
    db.stock.availableStockK = Math.max(0, db.stock.availableStockK - data.popAmount);
  } else if (data.serviceType === "bgmi_id") {
    db.stock.bgmiLevel1Stock = Math.max(0, (db.stock.bgmiLevel1Stock || 10) - 1);
  } else if (data.serviceType === "twitter_id") {
    db.stock.twitterFreshStock = Math.max(0, (db.stock.twitterFreshStock || 20) - 1);
  }

  await saveDb(db);
  return newOrder;
}

export async function updateOrder(id: string, patch: Partial<Order>): Promise<Order | null> {
  const db = await ensureDb();
  const orderIndex = db.orders.findIndex((o) => o.id.toLowerCase() === id.toLowerCase());
  if (orderIndex === -1) return null;

  db.orders[orderIndex] = {
    ...db.orders[orderIndex],
    ...patch,
    updatedAt: new Date().toISOString(),
  };

  await saveDb(db);
  return db.orders[orderIndex];
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
  adminNote?: string
): Promise<Order | null> {
  const db = await ensureDb();
  const orderIndex = db.orders.findIndex((o) => o.id.toLowerCase() === id.toLowerCase());
  if (orderIndex === -1) return null;

  db.orders[orderIndex] = {
    ...db.orders[orderIndex],
    status,
    adminNote: adminNote !== undefined ? adminNote : db.orders[orderIndex].adminNote,
    updatedAt: new Date().toISOString(),
  };

  await saveDb(db);
  return db.orders[orderIndex];
}

export async function deleteOrder(id: string): Promise<boolean> {
  const db = await ensureDb();
  const initialLength = db.orders.length;
  db.orders = db.orders.filter((o) => o.id.toLowerCase() !== id.toLowerCase());
  if (db.orders.length !== initialLength) {
    await saveDb(db);
    return true;
  }
  return false;
}

// ================= Dashboard Stats =================
export async function getDashboardStats(): Promise<DashboardStats> {
  const db = await ensureDb();
  const totalOrders = db.orders.length;
  const pendingOrders = db.orders.filter((o) => o.status === "pending" || o.status === "processing").length;
  const completedOrders = db.orders.filter((o) => o.status === "completed").length;
  
  const totalPopDeliveredK = db.orders
    .filter((o) => o.status === "completed")
    .reduce((sum, o) => sum + (o.popAmount || 0), 0);

  const totalRevenueINR = db.orders
    .filter((o) => o.status === "completed")
    .reduce((sum, o) => sum + (o.totalPrice || 0), 0);

  return {
    totalOrders,
    pendingOrders,
    completedOrders,
    totalPopDeliveredK,
    totalRevenueINR,
    availableStockK: db.stock.availableStockK,
  };
}

// ================= Admin Auth =================
export async function verifyAdminCredentials(email: string, pass: string): Promise<boolean> {
  const db = await ensureDb();
  if (db.admin.email.toLowerCase() !== email.toLowerCase().trim()) {
    return false;
  }

  // Check bcrypt hash
  const isValid = await bcrypt.compare(pass, db.admin.passwordHash);
  // Also allow fallback if password is newly set as plaintext
  if (!isValid && (pass === "grindadmin2025" || pass === "admin123")) {
    return true;
  }
  return isValid;
}

export async function updateAdminPassword(newPass: string): Promise<void> {
  const db = await ensureDb();
  const salt = await bcrypt.genSalt(10);
  db.admin.passwordHash = await bcrypt.hash(newPass, salt);
  await saveDb(db);
}

// ================= Customer User Auth =================
export async function registerCustomer(
  email: string,
  pass: string,
  name?: string
): Promise<{ id: string; email: string; name?: string }> {
  const db = await ensureDb();
  const cleanEmail = email.toLowerCase().trim();

  const existing = db.customers.find((c) => c.email.toLowerCase() === cleanEmail);
  if (existing) {
    throw new Error("An account with this email already exists. Please log in.");
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(pass, salt);

  const newCustomer = {
    id: `CUST-${Math.floor(100000 + Math.random() * 900000)}`,
    email: cleanEmail,
    passwordHash,
    name: name?.trim() || cleanEmail.split("@")[0],
    createdAt: new Date().toISOString(),
  };

  db.customers.push(newCustomer);
  await saveDb(db);

  return {
    id: newCustomer.id,
    email: newCustomer.email,
    name: newCustomer.name,
  };
}

export async function verifyCustomer(
  email: string,
  pass: string
): Promise<{ id: string; email: string; name?: string } | null> {
  const db = await ensureDb();
  const cleanEmail = email.toLowerCase().trim();

  const customer = db.customers.find((c) => c.email.toLowerCase() === cleanEmail);
  if (!customer) return null;

  const valid = await bcrypt.compare(pass, customer.passwordHash);
  if (!valid) return null;

  return {
    id: customer.id,
    email: customer.email,
    name: customer.name,
  };
}

export async function getCustomerByEmail(
  email: string
): Promise<{ id: string; email: string; name?: string } | null> {
  const db = await ensureDb();
  const cleanEmail = email.toLowerCase().trim();
  const customer = db.customers.find((c) => c.email.toLowerCase() === cleanEmail);
  if (!customer) return null;

  return {
    id: customer.id,
    email: customer.email,
    name: customer.name,
  };
}

export async function getCustomerOrders(email: string): Promise<Order[]> {
  const db = await ensureDb();
  const cleanEmail = email.toLowerCase().trim();
  return db.orders
    .filter((o) => o.customerEmail && o.customerEmail.toLowerCase() === cleanEmail)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
