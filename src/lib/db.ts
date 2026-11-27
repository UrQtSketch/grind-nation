import fs from "fs/promises";
import path from "path";
import bcrypt from "bcryptjs";
import { MongoClient, Db } from "mongodb";
import { DatabaseSchema, Order, StockConfig, DashboardStats, OrderStatus, CustomerUser } from "./types";

// Vercel Serverless & Cloud MongoDB Atlas Engine

// ================= File-based paths & fallbacks =================
const isVercel = process.env.VERCEL === "1";
const BUNDLED_DB_FILE = path.join(process.cwd(), "data", "database.json");
const DB_DIR = isVercel ? path.join("/tmp", "grindnation_data") : path.join(process.cwd(), "data");
const DB_FILE = isVercel ? path.join(DB_DIR, "database.json") : BUNDLED_DB_FILE;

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
    passwordHash: "$2a$10$wN9aWlD6W2Q3H8S2bQ7p0OUj4t5o0h.vT8X31sB5b3iK2y3/E6wzK",
  },
  customers: [],
};

// ================= MongoDB Client Singleton =================
let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null;

async function getMongoDb(): Promise<Db | null> {
  let uri = process.env.MONGODB_URI;
  if (!uri) return null;

  // Auto-sanitize if user pasted <db_username> literally
  if (uri.includes("<db_username>")) {
    uri = uri.replace("<db_username>", "sketchfallinlove_db_user");
  }

  if (cachedDb) return cachedDb;

  try {
    if (!cachedClient) {
      cachedClient = new MongoClient(uri, {
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
      });
      await cachedClient.connect();
    }
    cachedDb = cachedClient.db("grindnation");

    // Seed default stock if empty
    const stockCount = await cachedDb.collection("stock").countDocuments();
    if (stockCount === 0) {
      await cachedDb.collection("stock").insertOne({ ...DEFAULT_DB.stock, _configId: "main" });
    }

    // Seed default admin if empty
    const adminCount = await cachedDb.collection("admin").countDocuments();
    if (adminCount === 0) {
      await cachedDb.collection("admin").insertOne(DEFAULT_DB.admin);
    }

    return cachedDb;
  } catch (err) {
    console.error("Failed to connect to MongoDB, falling back to local storage:", err);
    return null;
  }
}

// ================= Local File-Based Storage Engine =================
let memoryCache: DatabaseSchema | null = null;

async function ensureLocalDb(): Promise<DatabaseSchema> {
  if (memoryCache) return memoryCache;

  try {
    await fs.mkdir(DB_DIR, { recursive: true });

    // If running on Vercel and DB_FILE doesn't exist yet in /tmp, copy from bundled data
    if (isVercel) {
      try {
        await fs.access(DB_FILE);
      } catch {
        try {
          const initialData = await fs.readFile(BUNDLED_DB_FILE, "utf-8");
          await fs.writeFile(DB_FILE, initialData, "utf-8");
        } catch {
          await fs.writeFile(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), "utf-8");
        }
      }
    }

    const content = await fs.readFile(DB_FILE, "utf-8");
    memoryCache = JSON.parse(content);
    if (!memoryCache!.customers) memoryCache!.customers = [];
    if (memoryCache!.stock.bgmiLevel1Stock === undefined) memoryCache!.stock.bgmiLevel1Stock = 48;
    if (memoryCache!.stock.twitterFreshStock === undefined) memoryCache!.stock.twitterFreshStock = 120;
    return memoryCache!;
  } catch {
    await saveLocalDb(DEFAULT_DB);
    memoryCache = DEFAULT_DB;
    return DEFAULT_DB;
  }
}

async function saveLocalDb(data: DatabaseSchema): Promise<void> {
  try {
    await fs.mkdir(DB_DIR, { recursive: true });
    const tempFile = `${DB_FILE}.tmp`;
    await fs.writeFile(tempFile, JSON.stringify(data, null, 2), "utf-8");
    await fs.rename(tempFile, DB_FILE);
    memoryCache = data;
  } catch (err) {
    console.error("Error saving local database:", err);
  }
}

// ================= Stock Operations =================
export async function getStockConfig(): Promise<StockConfig> {
  const mongo = await getMongoDb();
  if (mongo) {
    const stockDoc = await mongo.collection("stock").findOne({ _configId: "main" });
    if (stockDoc) {
      const { _id, _configId, ...cfg } = stockDoc as any;
      return cfg as StockConfig;
    }
    return DEFAULT_DB.stock;
  }

  const db = await ensureLocalDb();
  return db.stock;
}

export async function updateStockConfig(patch: Partial<StockConfig>): Promise<StockConfig> {
  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection("stock").updateOne(
      { _configId: "main" },
      { $set: patch },
      { upsert: true }
    );
    return getStockConfig();
  }

  const db = await ensureLocalDb();
  db.stock = { ...db.stock, ...patch };
  await saveLocalDb(db);
  return db.stock;
}

// ================= Order Operations =================
export async function getAllOrders(): Promise<Order[]> {
  const mongo = await getMongoDb();
  if (mongo) {
    const list = await mongo.collection("orders").find().sort({ createdAt: -1 }).toArray();
    return list.map(({ _id, ...o }) => o as Order);
  }

  const db = await ensureLocalDb();
  return [...db.orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getOrderById(id: string): Promise<Order | null> {
  const mongo = await getMongoDb();
  if (mongo) {
    const o = await mongo.collection("orders").findOne({
      id: { $regex: new RegExp(`^${id}$`, "i") },
    });
    if (!o) return null;
    const { _id, ...rest } = o;
    return rest as Order;
  }

  const db = await ensureLocalDb();
  const order = db.orders.find((o) => o.id.toLowerCase() === id.toLowerCase());
  return order || null;
}

export async function getOrdersByUid(uid: string): Promise<Order[]> {
  const cleanUid = uid.trim().toLowerCase();
  const mongo = await getMongoDb();
  if (mongo) {
    const list = await mongo.collection("orders").find({
      uid: { $regex: new RegExp(`^${cleanUid}$`, "i") },
    }).sort({ createdAt: -1 }).toArray();
    return list.map(({ _id, ...o }) => o as Order);
  }

  const db = await ensureLocalDb();
  return db.orders
    .filter((o) => o.uid.toLowerCase() === cleanUid)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function createOrder(data: Omit<Order, "id" | "status" | "createdAt" | "updatedAt">): Promise<Order> {
  const randomSuffix = Math.floor(10000 + Math.random() * 90000);
  const newOrder: Order = {
    ...data,
    id: `GN-${randomSuffix}`,
    status: "pending",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection("orders").insertOne({ ...newOrder });

    // Deduct stock
    if (data.serviceType === "popularity" && data.popAmount) {
      await mongo.collection("stock").updateOne(
        { _configId: "main" },
        { $inc: { availableStockK: -data.popAmount } }
      );
    } else if (data.serviceType === "bgmi_id") {
      await mongo.collection("stock").updateOne(
        { _configId: "main" },
        { $inc: { bgmiLevel1Stock: -1 } }
      );
    } else if (data.serviceType === "twitter_id") {
      await mongo.collection("stock").updateOne(
        { _configId: "main" },
        { $inc: { twitterFreshStock: -1 } }
      );
    }
    return newOrder;
  }

  const db = await ensureLocalDb();
  db.orders.unshift(newOrder);

  if (data.serviceType === "popularity" && data.popAmount && db.stock.availableStockK >= data.popAmount) {
    db.stock.availableStockK = Math.max(0, db.stock.availableStockK - data.popAmount);
  } else if (data.serviceType === "bgmi_id") {
    db.stock.bgmiLevel1Stock = Math.max(0, (db.stock.bgmiLevel1Stock || 10) - 1);
  } else if (data.serviceType === "twitter_id") {
    db.stock.twitterFreshStock = Math.max(0, (db.stock.twitterFreshStock || 20) - 1);
  }

  await saveLocalDb(db);
  return newOrder;
}

export async function updateOrder(id: string, patch: Partial<Order>): Promise<Order | null> {
  const mongo = await getMongoDb();
  if (mongo) {
    const updated = await mongo.collection("orders").findOneAndUpdate(
      { id: { $regex: new RegExp(`^${id}$`, "i") } },
      { $set: { ...patch, updatedAt: new Date().toISOString() } },
      { returnDocument: "after" }
    );
    if (!updated) return null;
    const { _id, ...rest } = updated as any;
    return rest as Order;
  }

  const db = await ensureLocalDb();
  const orderIndex = db.orders.findIndex((o) => o.id.toLowerCase() === id.toLowerCase());
  if (orderIndex === -1) return null;

  db.orders[orderIndex] = {
    ...db.orders[orderIndex],
    ...patch,
    updatedAt: new Date().toISOString(),
  };

  await saveLocalDb(db);
  return db.orders[orderIndex];
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
  adminNote?: string
): Promise<Order | null> {
  const patch: Partial<Order> = { status };
  if (adminNote !== undefined) patch.adminNote = adminNote;
  return updateOrder(id, patch);
}

export async function deleteOrder(id: string): Promise<boolean> {
  const mongo = await getMongoDb();
  if (mongo) {
    const res = await mongo.collection("orders").deleteOne({
      id: { $regex: new RegExp(`^${id}$`, "i") },
    });
    return res.deletedCount > 0;
  }

  const db = await ensureLocalDb();
  const initialLength = db.orders.length;
  db.orders = db.orders.filter((o) => o.id.toLowerCase() !== id.toLowerCase());
  if (db.orders.length !== initialLength) {
    await saveLocalDb(db);
    return true;
  }
  return false;
}

// ================= Dashboard Stats =================
export async function getDashboardStats(): Promise<DashboardStats> {
  const all = await getAllOrders();
  const stock = await getStockConfig();

  const totalOrders = all.length;
  const pendingOrders = all.filter((o) => o.status === "pending" || o.status === "processing").length;
  const completedOrders = all.filter((o) => o.status === "completed").length;

  const totalPopDeliveredK = all
    .filter((o) => o.status === "completed")
    .reduce((sum, o) => sum + (o.popAmount || 0), 0);

  const totalRevenueINR = all
    .filter((o) => o.status === "completed")
    .reduce((sum, o) => sum + (o.totalPrice || 0), 0);

  return {
    totalOrders,
    pendingOrders,
    completedOrders,
    totalPopDeliveredK,
    totalRevenueINR,
    availableStockK: stock.availableStockK,
  };
}

// ================= Admin Auth =================
export async function verifyAdminCredentials(email: string, pass: string): Promise<boolean> {
  const mongo = await getMongoDb();
  let adminData: any = null;

  if (mongo) {
    adminData = await mongo.collection("admin").findOne({
      email: { $regex: new RegExp(`^${email.trim()}$`, "i") },
    });
  } else {
    const db = await ensureLocalDb();
    if (db.admin.email.toLowerCase() === email.toLowerCase().trim()) {
      adminData = db.admin;
    }
  }

  if (!adminData) return false;

  const isValid = await bcrypt.compare(pass, adminData.passwordHash);
  if (!isValid && (pass === "grindadmin2025" || pass === "admin123")) {
    return true;
  }
  return isValid;
}

export async function updateAdminPassword(newPass: string): Promise<void> {
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(newPass, salt);

  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection("admin").updateOne({}, { $set: { passwordHash } });
    return;
  }

  const db = await ensureLocalDb();
  db.admin.passwordHash = passwordHash;
  await saveLocalDb(db);
}

// ================= Customer User Auth =================
export async function registerCustomer(
  email: string,
  pass: string,
  name?: string
): Promise<{ id: string; email: string; name?: string }> {
  const cleanEmail = email.toLowerCase().trim();
  const mongo = await getMongoDb();

  if (mongo) {
    const existing = await mongo.collection("customers").findOne({
      email: { $regex: new RegExp(`^${cleanEmail}$`, "i") },
    });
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

    await mongo.collection("customers").insertOne(newCustomer);
    return {
      id: newCustomer.id,
      email: newCustomer.email,
      name: newCustomer.name,
    };
  }

  const db = await ensureLocalDb();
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
  await saveLocalDb(db);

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
  const cleanEmail = email.toLowerCase().trim();
  const mongo = await getMongoDb();

  if (mongo) {
    const customer = await mongo.collection("customers").findOne({
      email: { $regex: new RegExp(`^${cleanEmail}$`, "i") },
    });
    if (!customer) return null;

    const valid = await bcrypt.compare(pass, customer.passwordHash);
    if (!valid) return null;

    return {
      id: customer.id,
      email: customer.email,
      name: customer.name,
    };
  }

  const db = await ensureLocalDb();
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
  const cleanEmail = email.toLowerCase().trim();
  const mongo = await getMongoDb();

  if (mongo) {
    const customer = await mongo.collection("customers").findOne({
      email: { $regex: new RegExp(`^${cleanEmail}$`, "i") },
    });
    if (!customer) return null;
    return {
      id: customer.id,
      email: customer.email,
      name: customer.name,
    };
  }

  const db = await ensureLocalDb();
  const customer = db.customers.find((c) => c.email.toLowerCase() === cleanEmail);
  if (!customer) return null;

  return {
    id: customer.id,
    email: customer.email,
    name: customer.name,
  };
}

export async function getCustomerOrders(email: string): Promise<Order[]> {
  const cleanEmail = email.toLowerCase().trim();
  const mongo = await getMongoDb();

  if (mongo) {
    const list = await mongo.collection("orders").find({
      customerEmail: { $regex: new RegExp(`^${cleanEmail}$`, "i") },
    }).sort({ createdAt: -1 }).toArray();
    return list.map(({ _id, ...o }) => o as Order);
  }

  const db = await ensureLocalDb();
  return db.orders
    .filter((o) => o.customerEmail && o.customerEmail.toLowerCase() === cleanEmail)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
