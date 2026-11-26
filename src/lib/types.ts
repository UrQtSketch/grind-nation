export type OrderStatus = 'pending' | 'processing' | 'completed' | 'rejected';
export type ContactMethod = 'telegram' | 'whatsapp' | 'email';
export type ServiceType = 'popularity' | 'bgmi_id' | 'twitter_id' | 'gold_id' | 'bgmi_uc';

export interface Order {
  id: string;
  serviceType?: ServiceType;
  serviceTitle?: string;
  uid: string;
  ign: string;
  popAmount?: number; // In K (for popularity)
  ratePerK?: number;  // In INR ₹
  totalPrice: number;
  deliveryContact?: string;
  serviceDetails?: string;
  contactMethod?: ContactMethod;
  contactValue?: string;
  startTime?: string;
  upiRef?: string;
  paymentScreenshot?: string; // base64 or URL
  status: OrderStatus;
  customerEmail?: string;
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerUser {
  id: string;
  email: string;
  passwordHash: string;
  name?: string;
  createdAt: string;
}

export interface StockConfig {
  availableStockK: number;
  defaultRatePerK: number;
  isOrdersOpen: boolean;
  bgmiLevel1Stock: number;
  twitterFreshStock: number;
  upiId: string;
  upiPayeeName: string;
  telegramHandle: string;
  whatsappNumber: string;
  contactEmail: string;
}

export interface AdminUser {
  email: string;
  passwordHash: string;
}

export interface DatabaseSchema {
  stock: StockConfig;
  orders: Order[];
  admin: AdminUser;
  customers: CustomerUser[];
}

export interface DashboardStats {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalPopDeliveredK: number;
  totalRevenueINR: number;
  availableStockK: number;
}
