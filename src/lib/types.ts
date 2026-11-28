export type OrderStatus = 'pending' | 'processing' | 'completed' | 'rejected';
export type ContactMethod = 'telegram' | 'whatsapp' | 'email';
export type ServiceType = 'popularity' | 'bgmi_id' | 'twitter_id' | 'gold_id' | 'bgmi_uc';

export interface Order {
  id: string;
  userId?: string; // Permanent Unique Customer ID (e.g. CUST-482401)
  customerName?: string;
  customerEmail?: string;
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
  adminNote?: string;
  completionEmailSent?: boolean;
  completionEmailSentAt?: string;
  completionEmailError?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerUser {
  id: string; // Permanent Unique Customer ID (e.g. CUST-482401)
  email: string;
  passwordHash: string;
  name?: string;
  resetToken?: string;
  resetTokenExpiry?: string;
  createdAt: string;
}

export interface StockConfig {
  availableStockK: number;
  defaultRatePerK: number;
  isOrdersOpen: boolean;

  // BGMI Level 1 IDs (Custom Quantity @ 6rs/id)
  bgmiLevel1Stock: number;
  bgmiIdRate: number; // Rate per ID (e.g. 6)
  bgmi1xPrice?: number;
  bgmi3xPrice?: number;
  bgmi5xPrice?: number;
  bgmi10xPrice?: number;
  isBgmiIdOpen?: boolean;

  // Twitter (X) IDs (Custom Quantity @ 6rs/id)
  twitterFreshStock: number;
  twitterIdRate: number; // Rate per ID (e.g. 6)
  twitter1xPrice?: number;
  twitter3xPrice?: number;
  twitter5xPrice?: number;
  twitter10xPrice?: number;
  isTwitterIdOpen?: boolean;

  // Gold IDs
  goldIdStock?: number;
  goldCustomPrice?: number;
  goldComboPrice?: number;
  goldSquadPrice?: number;
  isGoldIdOpen?: boolean;

  // BGMI UC
  bgmiUcStock?: number;
  uc60Price?: number;
  uc385Price?: number;
  uc720Price?: number;
  uc1800Price?: number;
  uc3850Price?: number;
  isBgmiUcOpen?: boolean;

  // Payment & Contact Info
  upiId: string;
  upiPayeeName: string;
  telegramHandle: string;
  whatsappNumber: string;
  contactEmail: string;

  // Automated Email Configuration (SMTP / Resend)
  emailProvider?: 'smtp' | 'resend';
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPass?: string;
  resendApiKey?: string;
  emailSender?: string;
}

export interface AdminUser {
  email: string;
  passwordHash: string;
}

export interface Review {
  id: string;
  name: string;
  rating: number; // 1 to 5
  service: 'popularity' | 'bgmi_id' | 'twitter_id' | 'general';
  serviceLabel: string;
  comment: string;
  verified: boolean;
  clanOrRole?: string;
  createdAt: string;
}

export interface DatabaseSchema {
  stock: StockConfig;
  orders: Order[];
  admin: AdminUser;
  customers: CustomerUser[];
  reviews?: Review[];
}

export interface DashboardStats {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalPopDeliveredK: number;
  totalRevenueINR: number;
  availableStockK: number;
}

export interface CustomerDashboardMetrics {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalSpentINR: number;
}
