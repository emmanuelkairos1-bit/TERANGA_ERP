export type InvoiceStatus = "payée" | "en attente" | "en retard" | "brouillon";
export type PurchaseStatus = "reçu" | "en cours" | "brouillon";
export type ExpenseStatus = "payée" | "à payer";
export type EmployeeStatus = "actif" | "congé" | "inactif";

export interface Client {
  id: string;
  name: string;
  contact: string;
  email: string;
  phone: string;
  company: string;
  address: string;
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  email: string;
  phone: string;
  company: string;
  address: string;
  createdAt: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  cost: number;
  quantity: number;
  minStock: number;
  createdAt: string;
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
  salary: number;
  phone: string;
  email: string;
  status: EmployeeStatus;
  hireDate: string;
  createdAt: string;
}

export interface LineItem {
  id: string;
  productId?: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Invoice {
  id: string;
  number: string;
  clientId: string;
  clientName: string;
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  items: LineItem[];
  subtotal: number;
  taxRate: number;
  tax: number;
  total: number;
  notes: string;
  createdAt: string;
}

export interface Purchase {
  id: string;
  number: string;
  supplierId: string;
  supplierName: string;
  orderDate: string;
  expectedDate: string;
  status: PurchaseStatus;
  items: LineItem[];
  total: number;
  notes: string;
  createdAt: string;
}

export interface Expense {
  id: string;
  category: string;
  description: string;
  amount: number;
  expenseDate: string;
  supplier: string;
  status: ExpenseStatus;
  createdAt: string;
}

export interface ERPData {
  clients: Client[];
  suppliers: Supplier[];
  products: Product[];
  employees: Employee[];
  invoices: Invoice[];
  purchases: Purchase[];
  expenses: Expense[];
}

export type EntityName = keyof ERPData;
export type EntityItem<K extends EntityName> = ERPData[K] extends Array<infer T> ? T : never;

export interface CompanySettings {
  name: string;
  legalName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  taxId: string;
  currency: string;
  logoUrl: string;
}

export const defaultCompanySettings: CompanySettings = {
  name: "Teranga SARL",
  legalName: "Teranga SARL",
  email: "contact@teranga.sn",
  phone: "+221 33 800 00 00",
  address: "Sacré-Cœur 3, Villa 12",
  city: "Dakar",
  country: "Sénégal",
  taxId: "SN-000000000",
  currency: "XOF",
  logoUrl: "",
};
