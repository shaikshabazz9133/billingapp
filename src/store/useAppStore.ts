import { create } from "zustand";
import {
  Customer,
  Invoice,
  Product,
  Payment,
  AppSettings,
  InvoiceItem,
  InvoiceStatus,
} from "../types";
import { CUSTOMERS } from "../data/customers";
import { PRODUCTS } from "../data/products";
import { INVOICES } from "../data/invoices";
import { PAYMENTS } from "../data/payments";
import { calculateInvoiceTotals } from "../utils/calculations";

interface AppState {
  // Auth
  isAuthenticated: boolean;
  hasSeenOnboarding: boolean;

  // Data
  customers: Customer[];
  products: Product[];
  invoices: Invoice[];
  payments: Payment[];

  // Settings
  settings: AppSettings;

  // UI State
  isLoading: boolean;
  searchQuery: string;
  invoiceFilter: InvoiceStatus | "all";

  // Auth Actions
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  completeOnboarding: () => void;

  // Customer Actions
  addCustomer: (
    customer: Omit<
      Customer,
      "id" | "createdAt" | "totalPurchases" | "totalAmount"
    >,
  ) => void;
  updateCustomer: (id: string, data: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  getCustomerById: (id: string) => Customer | undefined;

  // Product Actions
  addProduct: (product: Omit<Product, "id">) => void;
  updateProduct: (id: string, data: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  getProductById: (id: string) => Product | undefined;

  // Invoice Actions
  createInvoice: (data: {
    customerId: string;
    items: InvoiceItem[];
    discount?: number;
    notes?: string;
    dueDate: string;
  }) => Invoice;
  updateInvoice: (id: string, data: Partial<Invoice>) => void;
  deleteInvoice: (id: string) => void;
  markInvoicePaid: (id: string, method: string) => void;
  getInvoiceById: (id: string) => Invoice | undefined;
  getCustomerInvoices: (customerId: string) => Invoice[];

  // Filter/Search
  setSearchQuery: (q: string) => void;
  setInvoiceFilter: (filter: InvoiceStatus | "all") => void;

  // Settings Actions
  updateSettings: (settings: Partial<AppSettings>) => void;
  updateBusinessInfo: (info: Partial<import("../types").BusinessInfo>) => void;
  toggleTheme: () => void;

  // Payment Actions
  updatePaymentStatus: (id: string, status: Payment["status"]) => void;

  // Computed
  getDashboardStats: () => {
    totalRevenue: number;
    totalInvoices: number;
    pendingCount: number;
    paidCount: number;
    overdueCount: number;
    pendingAmount: number;
    weeklyData: number[];
    monthlyRevenue: { month: string; revenue: number }[];
  };
}

const DEFAULT_SETTINGS: AppSettings = {
  theme: "dark",
  currency: "INR",
  currencySymbol: "₹",
  invoicePrefix: "INV-",
  defaultGstRate: 18,
  businessInfo: {
    name: "TechBill Solutions",
    address: "123, Business Park, Koramangala",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560034",
    phone: "9876543210",
    email: "billing@techbill.in",
    gstin: "29ABCDE1234F1Z5",
    invoicePrefix: "INV-",
    currency: "INR",
    currencySymbol: "₹",
    bankName: "HDFC Bank",
    bankAccount: "12345678901234",
    bankIfsc: "HDFC0001234",
  },
};

let invoiceCounter = INVOICES.length + 1;

export const useAppStore = create<AppState>((set, get) => ({
  isAuthenticated: false,
  hasSeenOnboarding: false,
  customers: CUSTOMERS,
  products: PRODUCTS,
  invoices: INVOICES,
  payments: PAYMENTS,
  settings: DEFAULT_SETTINGS,
  isLoading: false,
  searchQuery: "",
  invoiceFilter: "all",

  login: async (email: string, _password: string) => {
    set({ isLoading: true });
    await new Promise((r) => setTimeout(r, 1500));
    if (email.includes("@") || email.length >= 10) {
      set({ isAuthenticated: true, isLoading: false });
      return true;
    }
    set({ isLoading: false });
    return false;
  },

  logout: () => set({ isAuthenticated: false }),

  completeOnboarding: () => set({ hasSeenOnboarding: true }),

  addCustomer: (customerData) => {
    const customer: Customer = {
      ...customerData,
      id: `c${Date.now()}`,
      createdAt: new Date().toISOString(),
      totalPurchases: 0,
      totalAmount: 0,
    };
    set((state) => ({ customers: [...state.customers, customer] }));
  },

  updateCustomer: (id, data) =>
    set((state) => ({
      customers: state.customers.map((c) =>
        c.id === id ? { ...c, ...data } : c,
      ),
    })),

  deleteCustomer: (id) =>
    set((state) => ({ customers: state.customers.filter((c) => c.id !== id) })),

  getCustomerById: (id) => get().customers.find((c) => c.id === id),

  addProduct: (productData) => {
    const product: Product = { ...productData, id: `p${Date.now()}` };
    set((state) => ({ products: [...state.products, product] }));
  },

  updateProduct: (id, data) =>
    set((state) => ({
      products: state.products.map((p) =>
        p.id === id ? { ...p, ...data } : p,
      ),
    })),

  deleteProduct: (id) =>
    set((state) => ({ products: state.products.filter((p) => p.id !== id) })),

  getProductById: (id) => get().products.find((p) => p.id === id),

  createInvoice: (data) => {
    const { settings } = get();
    const totals = calculateInvoiceTotals(data.items, data.discount ?? 0);
    const customer = get().getCustomerById(data.customerId);
    const num = invoiceCounter++;
    const invoice: Invoice = {
      id: `inv${Date.now()}`,
      invoiceNumber: `${settings.invoicePrefix}${String(num).padStart(4, "0")}`,
      prefix: settings.invoicePrefix,
      customerId: data.customerId,
      customerName: customer?.name ?? "Unknown",
      customerAddress: `${customer?.address ?? ""}, ${customer?.city ?? ""} - ${customer?.pincode ?? ""}`,
      customerGstin: customer?.gstin ?? "",
      items: data.items,
      subtotal: totals.subtotal,
      discount: totals.totalDiscount,
      gstAmount: totals.gstAmount,
      cgst: totals.cgst,
      sgst: totals.sgst,
      igst: totals.igst,
      total: totals.total,
      status: "pending",
      dueDate: data.dueDate,
      createdAt: new Date().toISOString(),
      notes: data.notes ?? "",
    };
    set((state) => ({
      invoices: [invoice, ...state.invoices],
      customers: state.customers.map((c) =>
        c.id === data.customerId
          ? {
              ...c,
              totalPurchases: c.totalPurchases + 1,
              totalAmount: c.totalAmount + totals.total,
            }
          : c,
      ),
    }));
    return invoice;
  },

  updateInvoice: (id, data) =>
    set((state) => ({
      invoices: state.invoices.map((inv) =>
        inv.id === id ? { ...inv, ...data } : inv,
      ),
    })),

  deleteInvoice: (id) =>
    set((state) => ({
      invoices: state.invoices.filter((inv) => inv.id !== id),
    })),

  markInvoicePaid: (id, method) =>
    set((state) => ({
      invoices: state.invoices.map((inv) =>
        inv.id === id
          ? {
              ...inv,
              status: "paid",
              paymentMethod: method as any,
              paidAt: new Date().toISOString(),
            }
          : inv,
      ),
    })),

  getInvoiceById: (id) => get().invoices.find((inv) => inv.id === id),

  getCustomerInvoices: (customerId) =>
    get().invoices.filter((inv) => inv.customerId === customerId),

  setSearchQuery: (searchQuery) => set({ searchQuery }),

  setInvoiceFilter: (invoiceFilter) => set({ invoiceFilter }),

  updateSettings: (s) =>
    set((state) => ({ settings: { ...state.settings, ...s } })),

  updateBusinessInfo: (info) =>
    set((state) => ({
      settings: {
        ...state.settings,
        businessInfo: { ...state.settings.businessInfo, ...info },
      },
    })),

  updatePaymentStatus: (id, status) =>
    set((state) => ({
      payments: state.payments.map((p) => (p.id === id ? { ...p, status } : p)),
    })),

  toggleTheme: () =>
    set((state) => ({
      settings: {
        ...state.settings,
        theme: state.settings.theme === "dark" ? "light" : "dark",
      },
    })),

  getDashboardStats: () => {
    const { invoices } = get();
    const paid = invoices.filter((i) => i.status === "paid");
    const pending = invoices.filter((i) => i.status === "pending");
    const overdue = invoices.filter((i) => i.status === "overdue");

    const totalRevenue = paid.reduce((s, i) => s + i.total, 0);
    const pendingAmount = [...pending, ...overdue].reduce(
      (s, i) => s + i.total,
      0,
    );

    const weeklyData = [65000, 89000, 78000, 115000, 98000, 140000, 125000];

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
    const monthlyRevenue = months.map((month, idx) => ({
      month,
      revenue: [280000, 350000, 420000, 390000, 510000, totalRevenue][idx] ?? 0,
    }));

    return {
      totalRevenue,
      totalInvoices: invoices.length,
      pendingCount: pending.length + overdue.length,
      paidCount: paid.length,
      overdueCount: overdue.length,
      pendingAmount,
      weeklyData,
      monthlyRevenue,
    };
  },
}));
