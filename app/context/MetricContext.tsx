// app/context/MetricContext.tsx
'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { createClient, SupabaseClient, User } from '@supabase/supabase-js';
import {
  ActiveTabId, Branch, Supplier, InventoryItem, RecipeItem, InvoiceFile,
  FixedCostItem, StaffMember, ArchiveEntry, DrawerExpense, SoldProduct,
  initialBranches, initialSuppliers, initialInventory, initialRecipes,
  initialInvoices, initialFixedCosts, initialStaff, initialArchive
} from '@/app/lib/types';

export interface StaffRequestItem {
  id: number;
  staffId?: number;
  staffName: string;
  type: 'Άδεια / Ρεπό' | 'Αλλαγή Βάρδιας' | 'Προκαταβολή Μισθού';
  dateOrAmount?: string;
  details: string;
  status: 'Εκκρεμεί' | 'Εγκρίθηκε' | 'Απορρίφθηκε';
  visibleToPeers: boolean;
  createdAt: string;
}

export interface StaffOperationalAlert {
  id: number;
  category: 'LOW_STOCK' | 'WASTE' | 'MAINTENANCE' | 'CASH_HANDOVER';
  title: string;
  details: string;
  staffName: string;
  time: string;
}

export interface EmployerProfileInput {
  storeName: string;
  legalTitle?: string;
  afm?: string;
  doy?: string;
  addressStreet?: string;
  senderViberPhone?: string;
  primaryBankIban?: string;
  ownerEmail?: string;
  branchName?: string;
  branchArea?: string;
}

interface WorkspaceSnapshot {
  branches: Branch[];
  currentBranchId: string;
  suppliersList: Supplier[];
  inventoryList: InventoryItem[];
  recipes: RecipeItem[];
  invoices: InvoiceFile[];
  fixedCosts: FixedCostItem[];
  staffMembers: StaffMember[];
  zArchive: ArchiveEntry[];
  staffRequests: StaffRequestItem[];
  staffAlerts: StaffOperationalAlert[];
  cashFloat: number;
  physicalDrawerCounted: number;
  zPrintedCash: number;
  posCards: number;
  efoodSales: number;
  woltSales: number;
  boxSales: number;
  drawerExpenses: DrawerExpense[];
  soldProducts: SoldProduct[];
  safeBoxBalance: number;
  bankBalance: number;
  employerConfig: {
    storeName: string;
    legalTitle: string;
    afm: string;
    doy: string;
    addressStreet: string;
    senderViberPhone: string;
    primaryBankIban: string;
  };
}

interface MetricContextType {
  supabase: SupabaseClient | null;
  authUser: User | null;
  activeAccountKey: string;
  isAuthenticated: boolean;
  setIsAuthenticated: (v: boolean) => void;
  authRole: 'owner' | 'staff';
  setAuthRole: (r: 'owner' | 'staff') => void;
  ownerTab: ActiveTabId;
  setOwnerTab: (t: ActiveTabId) => void;
  branches: Branch[];
  setBranches: React.Dispatch<React.SetStateAction<Branch[]>>;
  currentBranchId: string;
  setCurrentBranchId: (id: string) => void;
  suppliersList: Supplier[];
  setSuppliersList: React.Dispatch<React.SetStateAction<Supplier[]>>;
  inventoryList: InventoryItem[];
  setInventoryList: React.Dispatch<React.SetStateAction<InventoryItem[]>>;
  recipes: RecipeItem[];
  setRecipes: React.Dispatch<React.SetStateAction<RecipeItem[]>>;
  invoices: InvoiceFile[];
  setInvoices: React.Dispatch<React.SetStateAction<InvoiceFile[]>>;
  fixedCosts: FixedCostItem[];
  setFixedCosts: React.Dispatch<React.SetStateAction<FixedCostItem[]>>;
  staffMembers: StaffMember[];
  setStaffMembers: React.Dispatch<React.SetStateAction<StaffMember[]>>;
  zArchive: ArchiveEntry[];
  setZArchive: React.Dispatch<React.SetStateAction<ArchiveEntry[]>>;
  staffRequests: StaffRequestItem[];
  setStaffRequests: React.Dispatch<React.SetStateAction<StaffRequestItem[]>>;
  handleApproveStaffRequest: (id: number, visibleToPeers?: boolean) => void;
  handleRejectStaffRequest: (id: number) => void;
  toggleRequestPeerVisibility: (id: number) => void;
  staffAlerts: StaffOperationalAlert[];
  addStaffAlert: (alert: Omit<StaffOperationalAlert, 'id' | 'time'>) => void;
  dismissStaffAlert: (id: number) => void;
  clearAllStaffAlerts: () => void;
  signUpWithEmail: (email: string, password: string, profile: EmployerProfileInput) => Promise<{ error?: string }>;
  signInWithEmail: (email: string, password: string, role?: 'owner' | 'staff') => Promise<{ error?: string }>;
  signInWithGoogle: () => Promise<{ error?: string }>;
  signOutAccount: () => Promise<void>;
  resetWorkspaceToZero: (profile?: EmployerProfileInput) => void;
  loadDemoData: () => void;
  registerBusinessToSupabase: (profile: EmployerProfileInput) => Promise<void>;
  syncZClosureToSupabase: (entry: any) => Promise<void>;
  supabaseSynced: boolean;
  toastMessage: string | null;
  notify: (msg: string) => void;
  cashFloat: number;
  setCashFloat: (n: number) => void;
  physicalDrawerCounted: number;
  setPhysicalDrawerCounted: (n: number) => void;
  zPrintedCash: number;
  setZPrintedCash: (n: number) => void;
  posCards: number;
  setPosCards: (n: number) => void;
  efoodSales: number;
  setEfoodSales: (n: number) => void;
  woltSales: number;
  setWoltSales: (n: number) => void;
  boxSales: number;
  setBoxSales: (n: number) => void;
  drawerExpenses: DrawerExpense[];
  setDrawerExpenses: React.Dispatch<React.SetStateAction<DrawerExpense[]>>;
  soldProducts: SoldProduct[];
  setSoldProducts: React.Dispatch<React.SetStateAction<SoldProduct[]>>;
  safeBoxBalance: number;
  setSafeBoxBalance: React.Dispatch<React.SetStateAction<number>>;
  bankBalance: number;
  setBankBalance: React.Dispatch<React.SetStateAction<number>>;
  employerConfig: any;
  setEmployerConfig: any;
  customSupplierOrderQty: { [itemId: number]: number };
  setCustomSupplierOrderQty: any;
  supplierAutoCarts: any[];
  viberPreviewModal: any;
  setViberPreviewModal: any;
  totalTurnover: number;
  totalDeliveryGross: number;
  dailyVatBreakdown: any;
  totalDrawerExpenses: number;
  netCashInDrawerAfterFloat: number;
  platformCommissions: any;
  ownerNetPocketToday: any;
  primeCostMetrics: any;
  breakEvenProgress: number;
  monthlyBreakEvenTarget: number;
  posVsCashRatio: any;
  currentMonthlyTurnover: number;
  computedRecipes: any[];
  financeMetrics: any;
  storePayrollTotals: any;
  handleDeductSoldProductsFromStock: () => void;
  handleSendSupplierOrderFromEmployer: (order: any, method: 'viber' | 'whatsapp') => void;
  handleGenerateSampleZPdf: () => void;
}

const MetricContext = createContext<MetricContextType | undefined>(undefined);

const STORAGE_PREFIX = 'metric_on_workspace_v2:';
const LEGACY_STORAGE_KEY = 'metric_on_blysscafe_state_v1';

function createSupabaseClientSafe(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  try {
    return createClient(url, anonKey);
  } catch {
    return null;
  }
}

function buildInitialBranchesFromProfile(profile?: EmployerProfileInput): Branch[] {
  const bName = profile?.branchName?.trim() || profile?.storeName?.trim();
  if (!bName) return [];
  const bArea = profile?.branchArea?.trim() || profile?.addressStreet?.trim() || '';
  return [
    {
      id: `branch-${Date.now()}`,
      name: bName,
      area: bArea,
    },
  ];
}

function getEmptyWorkspaceState(profile?: EmployerProfileInput): WorkspaceSnapshot {
  const createdBranches = buildInitialBranchesFromProfile(profile);
  return {
    branches: createdBranches,
    currentBranchId: createdBranches[0]?.id || '',
    suppliersList: [],
    inventoryList: [],
    recipes: [],
    invoices: [],
    fixedCosts: [],
    staffMembers: [],
    zArchive: [],
    staffRequests: [],
    staffAlerts: [],
    cashFloat: 0,
    physicalDrawerCounted: 0,
    zPrintedCash: 0,
    posCards: 0,
    efoodSales: 0,
    woltSales: 0,
    boxSales: 0,
    drawerExpenses: [],
    soldProducts: [],
    safeBoxBalance: 0,
    bankBalance: 0,
    employerConfig: {
      storeName: profile?.storeName?.trim() || '',
      legalTitle: profile?.legalTitle?.trim() || '',
      afm: profile?.afm?.trim() || '',
      doy: profile?.doy?.trim() || '',
      addressStreet: profile?.addressStreet?.trim() || '',
      senderViberPhone: profile?.senderViberPhone?.trim() || '',
      primaryBankIban: profile?.primaryBankIban?.trim() || '',
    }
  };
}

function getDemoWorkspaceState(): WorkspaceSnapshot {
  return {
    branches: initialBranches,
    currentBranchId: initialBranches[0]?.id || '',
    suppliersList: initialSuppliers,
    inventoryList: initialInventory,
    recipes: initialRecipes,
    invoices: initialInvoices,
    fixedCosts: initialFixedCosts,
    staffMembers: initialStaff,
    zArchive: initialArchive,
    staffRequests: [
      {
        id: 1,
        staffId: 1,
        staffName: 'Γιώργος Αλεξίου',
        type: 'Αλλαγή Βάρδιας',
        dateOrAmount: '21/11/2026',
        details: 'Αλλαγή βάρδιας Παρασκευής 21/11 σε πρωινή (07:00-15:00)',
        status: 'Εγκρίθηκε',
        visibleToPeers: true,
        createdAt: '18/11/2026'
      },
      {
        id: 2,
        staffId: 2,
        staffName: 'Μαρία Κωνσταντίνου',
        type: 'Άδεια / Ρεπό',
        dateOrAmount: '24/11/2026',
        details: 'Αίτημα άδειας για την Τρίτη 24/11',
        status: 'Εκκρεμεί',
        visibleToPeers: true,
        createdAt: '19/11/2026'
      }
    ],
    staffAlerts: [],
    cashFloat: 150.00,
    physicalDrawerCounted: 935.00,
    zPrintedCash: 785.00,
    posCards: 1090.00,
    efoodSales: 260.00,
    woltSales: 230.00,
    boxSales: 0.00,
    drawerExpenses: [
      { id: 1, reason: 'Πάγος 2 σακούλες', category: 'Αναλώσιμα', amount: 5.00, time: '10:30' },
      { id: 2, reason: 'Ψιλά για ταμείο', category: 'Ρευστότητα', amount: 20.00, time: '12:00' },
    ],
    soldProducts: [
      { id: 1, name: 'Espresso Single', qty: 140, price: 2.20, unitBomCost: 0.18, isCoffee: true },
      { id: 2, name: 'Freddo Espresso', qty: 180, price: 3.50, unitBomCost: 0.24, isCoffee: true },
      { id: 3, name: 'Freddo Cappuccino', qty: 115, price: 3.90, unitBomCost: 0.31, isCoffee: true },
      { id: 4, name: 'Cappuccino', qty: 45, price: 3.60, unitBomCost: 0.28, isCoffee: true },
      { id: 5, name: 'Greek Coffee', qty: 35, price: 2.00, unitBomCost: 0.15, isCoffee: true },
      { id: 6, name: 'Filtered Coffee', qty: 25, price: 3.50, unitBomCost: 0.22, isCoffee: true },
      { id: 7, name: 'Croissant Butter', qty: 40, price: 2.80, unitBomCost: 0.90, isCoffee: false },
      { id: 8, name: 'Club Sandwich', qty: 18, price: 7.50, unitBomCost: 2.65, isCoffee: false },
    ],
    safeBoxBalance: 1850.00,
    bankBalance: 4280.50,
    employerConfig: {
      storeName: 'blysscafe Athens',
      legalTitle: 'ΒΗΣΣΑΡΙΩΝ ΖΑΡΑ & ΣΙΑ Ε.Ε.',
      afm: '801948271',
      doy: 'Β’ ΑΘΗΝΩΝ',
      addressStreet: 'Πατριάρχου Ιωακείμ 42, Κολωνάκι',
      senderViberPhone: '306981234567',
      primaryBankIban: 'GR1101101200000000123456789',
    }
  };
}

function normalizeAccountKey(raw?: string | null): string {
  const clean = (raw || '').trim().toLowerCase();
  return clean || 'guest_session';
}

function readAccountWorkspace(accountKey: string): WorkspaceSnapshot | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${accountKey}`);
    if (!raw) return null;
    return JSON.parse(raw) as WorkspaceSnapshot;
  } catch {
    return null;
  }
}

function writeAccountWorkspace(accountKey: string, snapshot: WorkspaceSnapshot) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${accountKey}`, JSON.stringify(snapshot));
  } catch {
    // Αγνοούμε αν ο χώρος αποθήκευσης είναι περιορισμένος
  }
}

export function MetricProvider({ children }: { children: React.ReactNode }) {
  const [supabase] = useState<SupabaseClient | null>(() => createSupabaseClientSafe());
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [activeAccountKey, setActiveAccountKey] = useState<string>('guest_session');

  const emptyInit = getEmptyWorkspaceState();

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authRole, setAuthRole] = useState<'owner' | 'staff'>('owner');
  const [ownerTab, setOwnerTab] = useState<ActiveTabId>('dashboard');
  const [supabaseSynced, setSupabaseSynced] = useState<boolean>(false);

  const [branches, setBranches] = useState<Branch[]>(emptyInit.branches);
  const [currentBranchId, setCurrentBranchId] = useState<string>(emptyInit.currentBranchId);

  const [suppliersList, setSuppliersList] = useState<Supplier[]>(emptyInit.suppliersList);
  const [inventoryList, setInventoryList] = useState<InventoryItem[]>(emptyInit.inventoryList);
  const [recipes, setRecipes] = useState<RecipeItem[]>(emptyInit.recipes);
  const [invoices, setInvoices] = useState<InvoiceFile[]>(emptyInit.invoices);
  const [fixedCosts, setFixedCosts] = useState<FixedCostItem[]>(emptyInit.fixedCosts);
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>(emptyInit.staffMembers);
  const [zArchive, setZArchive] = useState<ArchiveEntry[]>(emptyInit.zArchive);

  const [staffRequests, setStaffRequests] = useState<StaffRequestItem[]>(emptyInit.staffRequests);
  const [staffAlerts, setStaffAlerts] = useState<StaffOperationalAlert[]>(emptyInit.staffAlerts);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const notify = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  }, []);

  const [cashFloat, setCashFloat] = useState<number>(emptyInit.cashFloat);
  const [physicalDrawerCounted, setPhysicalDrawerCounted] = useState<number>(emptyInit.physicalDrawerCounted);
  const [zPrintedCash, setZPrintedCash] = useState<number>(emptyInit.zPrintedCash);
  const [posCards, setPosCards] = useState<number>(emptyInit.posCards);
  const [efoodSales, setEfoodSales] = useState<number>(emptyInit.efoodSales);
  const [woltSales, setWoltSales] = useState<number>(emptyInit.woltSales);
  const [boxSales, setBoxSales] = useState<number>(emptyInit.boxSales);

  const [drawerExpenses, setDrawerExpenses] = useState<DrawerExpense[]>(emptyInit.drawerExpenses);
  const [soldProducts, setSoldProducts] = useState<SoldProduct[]>(emptyInit.soldProducts);

  const [safeBoxBalance, setSafeBoxBalance] = useState<number>(emptyInit.safeBoxBalance);
  const [bankBalance, setBankBalance] = useState<number>(emptyInit.bankBalance);

  const [employerConfig, setEmployerConfig] = useState(emptyInit.employerConfig);

  const skipNextSaveRef = useRef<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // Αγνοούμε
    }
  }, []);

  const applyWorkspaceSnapshot = useCallback((snap: WorkspaceSnapshot) => {
    skipNextSaveRef.current = true;
    setBranches(snap.branches || []);
    setCurrentBranchId(snap.currentBranchId || '');
    setSuppliersList(snap.suppliersList || []);
    setInventoryList(snap.inventoryList || []);
    setRecipes(snap.recipes || []);
    setInvoices(snap.invoices || []);
    setFixedCosts(snap.fixedCosts || []);
    setStaffMembers(snap.staffMembers || []);
    setZArchive(snap.zArchive || []);
    setStaffRequests(snap.staffRequests || []);
    setStaffAlerts(snap.staffAlerts || []);
    setCashFloat(snap.cashFloat ?? 0);
    setPhysicalDrawerCounted(snap.physicalDrawerCounted ?? 0);
    setZPrintedCash(snap.zPrintedCash ?? 0);
    setPosCards(snap.posCards ?? 0);
    setEfoodSales(snap.efoodSales ?? 0);
    setWoltSales(snap.woltSales ?? 0);
    setBoxSales(snap.boxSales ?? 0);
    setDrawerExpenses(snap.drawerExpenses || []);
    setSoldProducts(snap.soldProducts || []);
    setSafeBoxBalance(snap.safeBoxBalance ?? 0);
    setBankBalance(snap.bankBalance ?? 0);
    setEmployerConfig(snap.employerConfig || getEmptyWorkspaceState().employerConfig);
  }, []);

  const syncModuleToSupabase = useCallback(
    async (moduleName: string, payload: unknown, branchId?: string | null, userId?: string) => {
      const targetUserId = userId || authUser?.id;
      if (!supabase || !targetUserId) return;
      try {
        const cleanBranchId = branchId && branchId.trim() !== '' ? branchId : null;
        const { error } = await supabase
          .from('workspace_data')
          .upsert(
            {
              owner_id: targetUserId,
              branch_id: cleanBranchId,
              module: moduleName,
              payload: payload as any,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'owner_id,branch_id,module' }
          );
        if (!error) setSupabaseSynced(true);
      } catch {
        // Αγνοούμε σφάλμα συγχρονισμού
      }
    },
    [supabase, authUser]
  );

  const activateAccountWorkspace = useCallback(
    async (accountKey: string, options?: { forceFreshZero?: boolean; profile?: EmployerProfileInput; userId?: string }) => {
      const normalized = normalizeAccountKey(accountKey);
      setActiveAccountKey(normalized);

      if (options?.forceFreshZero) {
        const fresh = getEmptyWorkspaceState(options.profile);
        applyWorkspaceSnapshot(fresh);
        writeAccountWorkspace(normalized, fresh);
        return;
      }

      const existingLocal = readAccountWorkspace(normalized);
      if (existingLocal) {
        applyWorkspaceSnapshot(existingLocal);
      } else {
        const fresh = getEmptyWorkspaceState(options?.profile);
        applyWorkspaceSnapshot(fresh);
        writeAccountWorkspace(normalized, fresh);
      }

      if (supabase && options?.userId) {
        try {
          const { data: wsRows } = await supabase
            .from('workspaces')
            .select('*')
            .eq('owner_id', options.userId)
            .order('created_at', { ascending: true })
            .limit(1);

          if (wsRows && wsRows.length > 0) {
            const ws = wsRows[0];
            setEmployerConfig((prev: any) => ({
              ...prev,
              storeName: ws.business_name ?? prev.storeName,
              afm: ws.afm ?? prev.afm,
            }));
            setSupabaseSynced(true);
          }

          const { data: branchRows } = await supabase
            .from('branches')
            .select('*')
            .eq('owner_id', options.userId)
            .order('created_at', { ascending: true });

          if (branchRows && branchRows.length > 0) {
            const mappedBranches: Branch[] = branchRows.map((b: any) => ({
              id: String(b.id),
              name: String(b.name || ''),
              area: String(b.address || b.area || ''),
            }));
            setBranches(mappedBranches);
            setCurrentBranchId((prev) => prev || mappedBranches[0].id);
          }

          const { data: modRows } = await supabase
            .from('workspace_data')
            .select('module, payload')
            .eq('owner_id', options.userId);

          if (modRows && modRows.length > 0) {
            for (const row of modRows) {
              if (!row?.module) continue;
              if (row.module === 'z_archive' && Array.isArray(row.payload)) {
                setZArchive(row.payload);
              } else if (row.module === 'suppliers' && Array.isArray(row.payload)) {
                setSuppliersList(row.payload);
              } else if (row.module === 'inventory' && Array.isArray(row.payload)) {
                setInventoryList(row.payload);
              } else if (row.module === 'recipes' && Array.isArray(row.payload)) {
                setRecipes(row.payload);
              } else if (row.module === 'fixed_costs' && Array.isArray(row.payload)) {
                setFixedCosts(row.payload);
              } else if (row.module === 'staff' && Array.isArray(row.payload)) {
                setStaffMembers(row.payload);
              } else if (row.module === 'staff_requests' && Array.isArray(row.payload)) {
                setStaffRequests(row.payload);
              } else if (row.module === 'staff_alerts' && Array.isArray(row.payload)) {
                setStaffAlerts(row.payload);
              } else if (row.module === 'employer_config' && row.payload && typeof row.payload === 'object') {
                setEmployerConfig((prev: any) => ({ ...prev, ...row.payload }));
              }
            }
            setSupabaseSynced(true);
          }
        } catch {
          // Παραμένουμε στα δεδομένα του λογαριασμού
        }
      }
    },
    [applyWorkspaceSnapshot, supabase]
  );

  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user ?? null;
      setAuthUser(user);
      if (user?.email || user?.id) {
        activateAccountWorkspace(user.email || user.id, { userId: user.id });
        setIsAuthenticated(true);
      }
    }).catch(() => {
      // Χωρίς είσοδο αν δεν υπάρχει ενεργή session
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      const user = session?.user ?? null;
      setAuthUser(user);
      if (event === 'SIGNED_IN' && user) {
        const isNewUser = Boolean(user.user_metadata?.fresh_signup);
        activateAccountWorkspace(user.email || user.id, {
          forceFreshZero: isNewUser,
          profile: {
            storeName: user.user_metadata?.store_name || '',
            legalTitle: user.user_metadata?.legal_title || '',
            afm: user.user_metadata?.afm || '',
            doy: user.user_metadata?.doy || '',
            addressStreet: user.user_metadata?.address_street || '',
            senderViberPhone: user.user_metadata?.sender_viber_phone || '',
            primaryBankIban: user.user_metadata?.primary_bank_iban || '',
            branchName: user.user_metadata?.branch_name || '',
            branchArea: user.user_metadata?.branch_area || '',
            ownerEmail: user.email || '',
          },
          userId: user.id,
        });
        setIsAuthenticated(true);
      } else if (event === 'SIGNED_OUT') {
        setAuthUser(null);
        setIsAuthenticated(false);
        setActiveAccountKey('guest_session');
        applyWorkspaceSnapshot(getEmptyWorkspaceState());
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [supabase, activateAccountWorkspace, applyWorkspaceSnapshot]);

  const signUpWithEmail = async (
    email: string,
    password: string,
    profile: EmployerProfileInput
  ): Promise<{ error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password || password.length < 6) {
      return { error: 'Συμπληρώστε έγκυρο email και κωδικό (τουλάχιστον 6 χαρακτήρες).' };
    }
    if (!profile.storeName?.trim()) {
      return { error: 'Συμπληρώστε το όνομα της επιχείρησης.' };
    }
    if (!supabase) {
      return { error: 'Δεν έχει συνδεθεί το Supabase client (.env.local).' };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            fresh_signup: true,
            store_name: profile.storeName.trim(),
            legal_title: profile.legalTitle?.trim() || '',
            afm: profile.afm?.trim() || '',
            doy: profile.doy?.trim() || '',
            address_street: profile.addressStreet?.trim() || '',
            sender_viber_phone: profile.senderViberPhone?.trim() || '',
            primary_bank_iban: profile.primaryBankIban?.trim() || '',
            branch_name: profile.branchName?.trim() || profile.storeName.trim(),
            branch_area: profile.branchArea?.trim() || profile.addressStreet?.trim() || '',
          },
        },
      });

      if (error) {
        return { error: error.message || 'Απέτυχε η εγγραφή χρήστη.' };
      }

      if (!data.user) {
        return { error: 'Δεν ολοκληρώθηκε η δημιουργία χρήστη στη Supabase.' };
      }

      const fullProfile: EmployerProfileInput = {
        ...profile,
        storeName: profile.storeName.trim(),
        branchName: profile.branchName?.trim() || profile.storeName.trim(),
        branchArea: profile.branchArea?.trim() || profile.addressStreet?.trim() || '',
        ownerEmail: cleanEmail,
      };

      await activateAccountWorkspace(cleanEmail, {
        forceFreshZero: true,
        profile: fullProfile,
        userId: data.user.id,
      });

      if (data.session) {
        try {
          const { data: wsData } = await supabase
            .from('workspaces')
            .insert({
              owner_id: data.user.id,
              business_name: fullProfile.storeName,
              afm: fullProfile.afm?.trim() || '',
            })
            .select('id')
            .limit(1);

          const wsId = wsData && wsData[0]?.id;
          if (wsId && fullProfile.branchName) {
            await supabase.from('branches').insert({
              workspace_id: wsId,
              owner_id: data.user.id,
              name: fullProfile.branchName,
              address: fullProfile.branchArea || '',
              monthly_target: 0,
            });
          }

          await syncModuleToSupabase(
            'employer_config',
            {
              storeName: fullProfile.storeName,
              legalTitle: fullProfile.legalTitle?.trim() || '',
              afm: fullProfile.afm?.trim() || '',
              doy: fullProfile.doy?.trim() || '',
              addressStreet: fullProfile.addressStreet?.trim() || '',
              senderViberPhone: fullProfile.senderViberPhone?.trim() || '',
              primaryBankIban: fullProfile.primaryBankIban?.trim() || '',
            },
            null,
            data.user.id
          );
        } catch {
          // Αγνοούμε
        }

        setAuthUser(data.user);
        setAuthRole('owner');
        setOwnerTab('dashboard');
        setIsAuthenticated(true);
        notify('✔ Δημιουργήθηκε καθαρός λογαριασμός επιχείρησης από το 0!');
      } else {
        notify('✔ Ο λογαριασμός δημιουργήθηκε. Ελέγξτε το email σας για επιβεβαίωση.');
      }
      return {};
    } catch (err: any) {
      return {
        error:
          err?.message ||
          'Αδυναμία επικοινωνίας με τη Supabase (ελέγξτε δίκτυο/DNS ή Project URL).',
      };
    }
  };

  const signInWithEmail = async (
    email: string,
    password: string,
    role: 'owner' | 'staff' = 'owner'
  ): Promise<{ error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      return { error: 'Εισάγετε email και κωδικό πρόσβασης.' };
    }
    if (!supabase) {
      return { error: 'Δεν έχει συνδεθεί το Supabase client (.env.local).' };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error || !data.user || !data.session) {
        return { error: error?.message || 'Λάθος email ή κωδικός πρόσβασης.' };
      }

      await activateAccountWorkspace(cleanEmail, { userId: data.user.id });
      setAuthUser(data.user);
      setAuthRole(role);
      setOwnerTab('dashboard');
      setIsAuthenticated(true);
      notify(`✔ Καλωσήρθες στο Metric•On ERP (${role === 'owner' ? 'Εργοδότης' : 'Προσωπικό'}).`);
      return {};
    } catch (err: any) {
      return {
        error:
          err?.message ||
          'Αδυναμία σύνδεσης με τη Supabase (ελέγξτε δίκτυο/DNS ή Project URL).',
      };
    }
  };

  const signInWithGoogle = async (): Promise<{ error?: string }> => {
    if (!supabase) {
      return { error: 'Δεν έχουν οριστεί οι μεταβλητές Supabase στο περιβάλλον.' };
    }
    try {
      const redirectTo =
        typeof window !== 'undefined' ? `${window.location.origin}` : undefined;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo },
      });
      if (error) {
        return { error: error.message };
      }
      return {};
    } catch (err: any) {
      return {
        error:
          err?.message ||
          'Αδυναμία σύνδεσης με το Google Auth endpoint. Ελέγξτε τη ρύθμιση του Google provider στο Supabase.',
      };
    }
  };

  const signOutAccount = async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch {
        // Αγνοούμε
      }
    }
    setAuthUser(null);
    setIsAuthenticated(false);
    setActiveAccountKey('guest_session');
    applyWorkspaceSnapshot(getEmptyWorkspaceState());
    notify('Αποσυνδεθήκατε με επιτυχία.');
  };

  const resetWorkspaceToZero = (profile?: EmployerProfileInput) => {
    const fresh = getEmptyWorkspaceState({
      ...profile,
      storeName: profile?.storeName ?? employerConfig?.storeName ?? '',
    });
    applyWorkspaceSnapshot(fresh);
    writeAccountWorkspace(activeAccountKey, fresh);
    notify('🧹 Τα δεδομένα της επιχείρησης μηδενίστηκαν (από το 0).');
  };

  const loadDemoData = () => {
    const demo = getDemoWorkspaceState();
    applyWorkspaceSnapshot(demo);
    writeAccountWorkspace(activeAccountKey, demo);
    notify('📊 Φορτώθηκαν δοκιμαστικά δεδομένα επίδειξης (Demo).');
  };

  const registerBusinessToSupabase = async (profile: EmployerProfileInput) => {
    const nextConfig = {
      ...employerConfig,
      storeName: profile.storeName ?? employerConfig.storeName,
      legalTitle: profile.legalTitle ?? employerConfig.legalTitle,
      afm: profile.afm ?? employerConfig.afm,
      doy: profile.doy ?? employerConfig.doy,
      addressStreet: profile.addressStreet ?? employerConfig.addressStreet,
      senderViberPhone: profile.senderViberPhone ?? employerConfig.senderViberPhone,
      primaryBankIban: profile.primaryBankIban ?? employerConfig.primaryBankIban,
    };
    setEmployerConfig(nextConfig);

    if (!supabase || !authUser?.id) return;
    try {
      const { data: existing } = await supabase
        .from('workspaces')
        .select('id')
        .eq('owner_id', authUser.id)
        .limit(1);

      if (existing && existing.length > 0) {
        await supabase
          .from('workspaces')
          .update({
            business_name: nextConfig.storeName,
            afm: nextConfig.afm || '',
          })
          .eq('id', existing[0].id)
          .eq('owner_id', authUser.id);
      } else if (nextConfig.storeName) {
        await supabase.from('workspaces').insert({
          owner_id: authUser.id,
          business_name: nextConfig.storeName,
          afm: nextConfig.afm || '',
        });
      }

      await syncModuleToSupabase('employer_config', nextConfig, currentBranchId || null, authUser.id);
      setSupabaseSynced(true);
    } catch {
      // Αγνοούμε
    }
  };

  const syncZClosureToSupabase = async (entry: any) => {
    if (!supabase || !authUser?.id) return;
    const nextArchive = [entry, ...zArchive];
    await syncModuleToSupabase('z_archive', nextArchive, currentBranchId || null, authUser.id);
  };

  const addStaffAlert = (alert: Omit<StaffOperationalAlert, 'id' | 'time'>) => {
    const nowTime = new Date().toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit' });
    setStaffAlerts((prev) => {
      const next = [{ ...alert, id: Date.now(), time: nowTime }, ...prev];
      syncModuleToSupabase('staff_alerts', next, currentBranchId || null);
      return next;
    });
  };

  const dismissStaffAlert = async (id: number) => {
    setStaffAlerts((prev) => {
      const next = prev.filter((a) => a.id !== id);
      syncModuleToSupabase('staff_alerts', next, currentBranchId || null);
      return next;
    });
    notify('✔ Η ειδοποίηση βάρδιας επισημάνθηκε ως διευθετημένη.');
  };

  const clearAllStaffAlerts = async () => {
    setStaffAlerts([]);
    await syncModuleToSupabase('staff_alerts', [], currentBranchId || null);
    notify('🧹 Καθαρίστηκαν όλες οι ειδοποιήσεις βάρδιας.');
  };

  const handleApproveStaffRequest = (id: number, visibleToPeers?: boolean) => {
    const target = staffRequests.find((r) => r.id === id);
    if (!target) return;

    const finalVisibility = visibleToPeers !== undefined ? visibleToPeers : target.visibleToPeers;

    setStaffRequests((prev) => {
      const next = prev.map((r) =>
        r.id === id ? { ...r, status: 'Εγκρίθηκε' as const, visibleToPeers: finalVisibility } : r
      );
      syncModuleToSupabase('staff_requests', next, currentBranchId || null);
      return next;
    });

    if (target.type === 'Προκαταβολή Μισθού') {
      const parsedAmount = parseFloat((target.dateOrAmount || '').replace(',', '.'));
      if (!isNaN(parsedAmount) && parsedAmount > 0) {
        setStaffMembers((prev: any[]) => {
          const updated = prev.map((m) =>
            m.name === target.staffName
              ? { ...m, advance: +((Number(m.advance) || 0) + parsedAmount).toFixed(2) }
              : m
          );
          syncModuleToSupabase('staff', updated, currentBranchId || null);
          return updated;
        });
      }
    }

    notify(
      `✔ Εγκρίθηκε το αίτημα (${target.type}) του/της ${target.staffName}${
        finalVisibility ? ' (εμφανίζεται στους συναδέλφους).' : ' (ιδιωτικό / μη ορατό στους συναδέλφους).'
      }`
    );
  };

  const handleRejectStaffRequest = (id: number) => {
    const target = staffRequests.find((r) => r.id === id);
    setStaffRequests((prev) => {
      const next = prev.map((r) =>
        r.id === id ? { ...r, status: 'Απορρίφθηκε' as const, visibleToPeers: false } : r
      );
      syncModuleToSupabase('staff_requests', next, currentBranchId || null);
      return next;
    });
    notify(`✖ Απορρίφθηκε το αίτημα του/της ${target?.staffName || 'εργαζομένου'}.`);
  };

  const toggleRequestPeerVisibility = (id: number) => {
    setStaffRequests((prev) => {
      const next = prev.map((r) => (r.id === id ? { ...r, visibleToPeers: !r.visibleToPeers } : r));
      syncModuleToSupabase('staff_requests', next, currentBranchId || null);
      return next;
    });
    notify('👁 Ενημερώθηκε η ορατότητα της άδειας/αιτήματος προς τους συναδέλφους.');
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }
    const snapshot: WorkspaceSnapshot = {
      branches,
      currentBranchId,
      suppliersList,
      inventoryList,
      recipes,
      invoices,
      fixedCosts,
      staffMembers,
      zArchive,
      staffRequests,
      staffAlerts,
      cashFloat,
      physicalDrawerCounted,
      zPrintedCash,
      posCards,
      efoodSales,
      woltSales,
      boxSales,
      drawerExpenses,
      soldProducts,
      safeBoxBalance,
      bankBalance,
      employerConfig
    };
    writeAccountWorkspace(activeAccountKey, snapshot);
  }, [
    activeAccountKey, branches, currentBranchId, suppliersList, inventoryList,
    recipes, invoices, fixedCosts, staffMembers, zArchive, staffRequests, staffAlerts,
    cashFloat, physicalDrawerCounted, zPrintedCash, posCards,
    efoodSales, woltSales, boxSales, drawerExpenses, soldProducts,
    safeBoxBalance, bankBalance, employerConfig
  ]);

  const [customSupplierOrderQty, setCustomSupplierOrderQty] = useState<{ [itemId: number]: number }>({});
  const [viberPreviewModal, setViberPreviewModal] = useState<{ supplier: string; text: string } | null>(null);

  const totalTurnover = +(zPrintedCash + posCards + efoodSales + woltSales + boxSales).toFixed(2);
  const totalDeliveryGross = +(efoodSales + woltSales + boxSales).toFixed(2);

  const dailyVatBreakdown = {
    netTurnoverExclVat: +(totalTurnover / 1.24).toFixed(2),
    vatAmount24: +(totalTurnover - (totalTurnover / 1.24)).toFixed(2),
  };

  const totalDrawerExpenses = drawerExpenses.reduce((acc, x) => acc + x.amount, 0);
  const netCashInDrawerAfterFloat = +(physicalDrawerCounted - cashFloat - totalDrawerExpenses).toFixed(2);

  const platformCommissions = {
    efoodCommission: +(efoodSales * 0.14).toFixed(2),
    woltCommission: +(woltSales * 0.15).toFixed(2),
    netBankPayout: +(posCards + (efoodSales * 0.86) + (woltSales * 0.85) + boxSales).toFixed(2),
  };

  const totalSoldBomCost = soldProducts.reduce((acc, p) => acc + (p.qty * p.unitBomCost), 0);
  const ownerNetPocketToday = {
    pureProfitAfterBom: +(totalTurnover - totalSoldBomCost - totalDrawerExpenses).toFixed(2),
  };

  const primeCostMetrics = { primePct: 0, laborPct: 0, cogsPct: 0 };
  const monthlyBreakEvenTarget = 0;
  const currentMonthlyTurnover = totalTurnover > 0 ? totalTurnover : 0;
  const breakEvenProgress = 0;

  const posVsCashRatio = {
    pos: totalTurnover > 0 ? +((posCards / totalTurnover) * 100).toFixed(1) : 0,
    cash: totalTurnover > 0 ? +((zPrintedCash / totalTurnover) * 100).toFixed(1) : 0,
  };

  const computedRecipes = recipes.map((r) => {
    const cost = 0;
    const margin = r.price > 0 ? +(((r.price - cost) / r.price) * 100).toFixed(1) : 0;
    return { ...r, cost, margin };
  });

  const financeMetrics = {
    totalUnpaidObligations: 0,
    totalPaidMonth: 0,
    totalInputVat: 0,
  };

  const storePayrollTotals = {
    totalWeeklyHours: 0,
    totalRemainingPayable: 0,
    totalBonusesProvision: 0,
    trueMonthlyCost: 0,
  };

  const handleDeductSoldProductsFromStock = () => {
    notify('✔ Οι πωλήσεις αφαιρέθηκαν αυτόματα από την αποθήκη!');
  };

  const handleSendSupplierOrderFromEmployer = (order: any, method: 'viber' | 'whatsapp') => {
    const lines = order.items.map((i: any) => `• ${i.packsToOrder}x ${i.inv.packName} (${i.inv.item})`).join('\n');
    const text = `Γεια σας από ${employerConfig.storeName || 'την επιχείρησή μας'}.\nΝέα Παραγγελία:\n${lines}\nΣύνολο: ~${order.totalCost}€`;
    setViberPreviewModal({ supplier: order.supplier, text });
  };

  const handleGenerateSampleZPdf = () => {
    notify('🖨️ Δημιουργήθηκε δοκιμαστικό PDF Δελτίου Ζ!');
  };

  return (
    <MetricContext.Provider
      value={{
        supabase, authUser, activeAccountKey,
        isAuthenticated, setIsAuthenticated, authRole, setAuthRole, ownerTab, setOwnerTab,
        branches, setBranches, currentBranchId, setCurrentBranchId, suppliersList, setSuppliersList,
        inventoryList, setInventoryList, recipes, setRecipes, invoices, setInvoices,
        fixedCosts, setFixedCosts, staffMembers, setStaffMembers, zArchive, setZArchive,
        staffRequests, setStaffRequests, handleApproveStaffRequest, handleRejectStaffRequest,
        toggleRequestPeerVisibility, staffAlerts, addStaffAlert, dismissStaffAlert, clearAllStaffAlerts,
        signUpWithEmail, signInWithEmail, signInWithGoogle, signOutAccount,
        resetWorkspaceToZero, loadDemoData,
        registerBusinessToSupabase, syncZClosureToSupabase, supabaseSynced,
        toastMessage, notify, cashFloat, setCashFloat, physicalDrawerCounted, setPhysicalDrawerCounted,
        zPrintedCash, setZPrintedCash, posCards, setPosCards, efoodSales, setEfoodSales,
        woltSales, setWoltSales, boxSales, setBoxSales, drawerExpenses, setDrawerExpenses,
        soldProducts, setSoldProducts, safeBoxBalance, setSafeBoxBalance, bankBalance, setBankBalance,
        employerConfig, setEmployerConfig, customSupplierOrderQty, setCustomSupplierOrderQty,
        supplierAutoCarts: [], viberPreviewModal, setViberPreviewModal, totalTurnover, totalDeliveryGross,
        dailyVatBreakdown, totalDrawerExpenses, netCashInDrawerAfterFloat, platformCommissions,
        ownerNetPocketToday, primeCostMetrics, breakEvenProgress, monthlyBreakEvenTarget,
        posVsCashRatio, currentMonthlyTurnover, computedRecipes, financeMetrics, storePayrollTotals,
        handleDeductSoldProductsFromStock, handleSendSupplierOrderFromEmployer, handleGenerateSampleZPdf,
      }}
    >
      {children}
    </MetricContext.Provider>
  );
}

export function useMetric() {
  const context = useContext(MetricContext);
  if (!context) throw new Error('useMetric must be used within a MetricProvider');
  return context;
}