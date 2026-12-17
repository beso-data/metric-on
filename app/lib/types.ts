// app/lib/types.ts

export type ActiveTabId = 'dashboard' | 'sales' | 'inventory' | 'suppliers' | 'recipes' | 'invoices' | 'payroll' | 'settings' | 'support';

export interface Branch {
  id: string;
  name: string;
  area: string;
}

export interface Supplier {
  id: number;
  name: string;
  afm: string;
  contactPerson: string;
  phone: string;
  email: string;
  deliveryDays: string;
  moq: number;
  paymentTerms: string;
}

export interface InventoryItem {
  id: number;
  item: string;
  supplier: string;
  stock: number;
  unit: string;
  threshold: number;
  packName: string;
  unitsPerPack: number;
  packPrice: number;
  cost: number;
  prevCost: number;
  doseRatio: number;
  doseLabel: string;
  invoiceAliases: string[];
}

export interface RecipeItem {
  id: number;
  name: string;
  category: string;
  price: number;
  extraCost: number;
  details: string;
  bomLinks: { invId: number; qtyPerUnit: number; label: string }[];
}

export interface InvoiceFile {
  id: string;
  supplier: string;
  date: string;
  dueDate: string;
  amount: number;
  vat: number;
  status: 'Paid' | 'Pending';
  paymentMethod: string;
}

export interface FixedCostItem {
  id: number;
  title: string;
  category: string;
  dueDate: string;
  amount: number;
  status: 'Paid' | 'Pending';
  paymentMethod: string;
}

export interface StaffMember {
  id: number;
  name: string;
  role: string;
  afm: string;
  amka: string;
  phone: string;
  email: string;
  iban: string;
  hireDate: string;
  healthCertExpiry: string;
  contractType: string;
  shiftPreference: 'morning_only' | 'afternoon_only' | 'flexible';
  maxDaysPerWeek: number;
  salaryMode: 'hourly' | 'monthly';
  agreedBaseAmount: number;
  weeklyHours: number;
  salaryAdvance: number;
  tipWeight: number;
  efficiency: string;
  schedule: { [day: string]: string };
}

export interface ArchiveEntry {
  id: string;
  date: string;
  totalZ: number;
  cashNet: number;
  pos: number;
  delivery: number;
  expenses: number;
  netLeftToOwner: number;
}

export interface DrawerExpense {
  id: number;
  reason: string;
  category: string;
  amount: number;
  time: string;
}

export interface SoldProduct {
  id: number;
  name: string;
  qty: number;
  price: number;
  unitBomCost: number;
  isCoffee: boolean;
}

export const weekDays = ['Δευ', 'Τρι', 'Τετ', 'Πεμ', 'Παρ', 'Σαβ', 'Κυρ'];

export function parseSafeFloat(val: any): number {
  const parsed = parseFloat(val);
  return isNaN(parsed) ? 0 : parsed;
}

export function formatEUR(val: number, decimals: number = 2): string {
  return `${val.toFixed(decimals)} €`;
}

export function getScheduleStats(schedule: any) {
  let weeklyWorkedHours = 0;
  if (schedule) {
    Object.values(schedule).forEach((val: any) => {
      if (val && typeof val === 'string' && val.trim() !== '' && !val.toUpperCase().includes('ΡΕΠΟ')) {
        weeklyWorkedHours += 8;
      }
    });
  }
  return { weeklyWorkedHours };
}

export function calculateGreekPayroll(staff: StaffMember) {
  return { netPay: staff.agreedBaseAmount * 120 };
}

export const initialBranches: Branch[] = [];

export const initialSuppliers: Supplier[] = [];

export const initialInventory: InventoryItem[] = [];

export const initialRecipes: RecipeItem[] = [];

export const initialInvoices: InvoiceFile[] = [];

export const initialFixedCosts: FixedCostItem[] = [];

export const initialStaff: StaffMember[] = [];

export const initialArchive: ArchiveEntry[] = [];

export const initialHourlySales: { time: string; sales: number }[] = [];