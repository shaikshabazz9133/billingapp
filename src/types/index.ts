export type ThemeMode = "light" | "dark";

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  gstin: string;
  panNumber?: string;
  city: string;
  state: string;
  pincode: string;
  createdAt: string;
  totalPurchases: number;
  totalAmount: number;
  avatar: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  gstRate: number;
  unit: string;
  stock: number;
  category: string;
  hsn: string;
}

export interface InvoiceItem {
  id: string;
  productId: string;
  productName: string;
  description: string;
  quantity: number;
  price: number;
  discount: number;
  gstRate: number;
  amount: number;
}

export type InvoiceStatus = "paid" | "pending" | "overdue" | "draft";
export type PaymentMethod =
  | "cash"
  | "upi"
  | "bank_transfer"
  | "cheque"
  | "card";

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  customerAddress: string;
  customerGstin: string;
  items: InvoiceItem[];
  subtotal: number;
  discount: number;
  gstAmount: number;
  cgst: number;
  sgst: number;
  igst: number;
  total: number;
  status: InvoiceStatus;
  dueDate: string;
  createdAt: string;
  notes: string;
  paymentMethod?: PaymentMethod;
  paidAt?: string;
  prefix: string;
}

export interface Payment {
  id: string;
  invoiceId: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  amount: number;
  method: PaymentMethod;
  status: "completed" | "pending" | "failed";
  date: string;
  transactionId?: string;
  notes?: string;
}

export interface BusinessInfo {
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  email: string;
  gstin: string;
  panNumber?: string;
  invoicePrefix: string;
  logo?: string;
  currency: string;
  currencySymbol: string;
  bankName?: string;
  bankAccount?: string;
  bankIfsc?: string;
  bankHolder?: string;
}

export interface AppSettings {
  theme: ThemeMode;
  currency: string;
  currencySymbol: string;
  invoicePrefix: string;
  defaultGstRate: number;
  businessInfo: BusinessInfo;
}

export interface DashboardStats {
  totalRevenue: number;
  totalInvoices: number;
  pendingPayments: number;
  paidInvoices: number;
  overdueInvoices: number;
  thisMonthRevenue: number;
  lastMonthRevenue: number;
  topCustomer: string;
}

export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Auth: undefined;
  Login: undefined;
  OTP: { mobile: string };
  Main: undefined;
};

export type MainTabParamList = {
  Dashboard: undefined;
  Invoices: undefined;
  Customers: undefined;
  Products: undefined;
  Settings: undefined;
};

export type MainStackParamList = {
  TabNavigator: undefined;
  CreateInvoice: { invoiceId?: string; prefillCustomerId?: string };
  InvoiceDetail: { invoiceId: string };
  PrintInvoice: { invoiceId: string };
  CustomerDetail: { customerId: string };
  AddCustomer: { customerId?: string };
  ProductDetail: { productId: string };
  AddProduct: { productId?: string };
  Reports: undefined;
  Payments: undefined;
};
