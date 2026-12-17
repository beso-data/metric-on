// app/components/views/InvoicesView.tsx
'use client';

import React, { useState, useMemo } from 'react';
import { useMetric } from '@/app/context/MetricContext';
import {
  FileText, Plus, Trash2, Edit3, X, Search,
  Landmark, Download, Receipt, CalendarClock
} from 'lucide-react';

interface ManagedInvoice {
  id: string;
  supplier: string;
  category: 'Πρώτες Ύλες & Καφέδες' | 'Συσκευασία & Αναλώσιμα' | 'Εξοπλισμός & Συντήρηση' | 'Λοιπά Τιμολόγια';
  date: string;
  dueDate: string;
  amount: number;
  vat: number;
  status: 'Pending' | 'Paid';
  paymentMethod: 'Τράπεζα' | 'Μετρητά' | 'Κάρτα Εταιρείας' | 'IRIS / Άμεση';
  notes?: string;
}

interface FixedExpenseItem {
  id: number;
  title: string;
  category: 'Ενοίκιο' | 'Ενέργεια & Ύδρευση' | 'Λογιστήριο & Νομικά' | 'Τηλεπικοινωνίες & POS' | 'Ασφάλιστρα & Άδειες';
  billingDay: number;
  amount: number;
  vatRate: 0 | 13 | 24;
  paymentMethod: 'Τράπεζα' | 'Πάγια Εντολή' | 'Μετρητά';
  status: 'Pending' | 'Paid';
}

export default function InvoicesView() {
  const {
    invoices,
    setInvoices,
    currentMonthlyTurnover,
    platformCommissions,
    primeCostMetrics,
    storePayrollTotals,
    employerConfig,
    notify
  } = useMetric();

const normalizedInvoices: ManagedInvoice[] = useMemo(() => {
  return (invoices || []).map((inv) => {
    const row = inv as unknown as Record<string, unknown>;
    return {
      id: String(row.id || ''),
      supplier: String(row.supplier || ''),
      category: (row.category as ManagedInvoice['category']) || 'Πρώτες Ύλες & Καφέδες',
      date: String(row.date || new Date().toLocaleDateString('el-GR')),
      dueDate: String(row.dueDate || ''),
      amount: Number(row.amount) || 0,
      vat: row.vat !== undefined ? Number(row.vat) : 0,
      status: row.status === 'Paid' ? 'Paid' : 'Pending',
      paymentMethod: (row.paymentMethod as ManagedInvoice['paymentMethod']) || 'Τράπεζα',
      notes: String(row.notes || '')
    };
  });
}, [invoices]);

  const [fixedList, setFixedList] = useState<FixedExpenseItem[]>([]);
  const [activeSection, setActiveSection] = useState<'invoices' | 'fixed'>('invoices');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Pending' | 'Paid'>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [editingInvoiceOriginalId, setEditingInvoiceOriginalId] = useState<string | null>(null);
  const [invCode, setInvCode] = useState('');
  const [invSupplier, setInvSupplier] = useState('');
  const [invCategory, setInvCategory] = useState<ManagedInvoice['category']>('Πρώτες Ύλες & Καφέδες');
  const [invDate, setInvDate] = useState(new Date().toLocaleDateString('el-GR'));
  const [invDueDate, setInvDueDate] = useState('');
  const [invAmount, setInvAmount] = useState<number>(0);
  const [invVat, setInvVat] = useState<number>(0);
  const [invPaymentMethod, setInvPaymentMethod] = useState<ManagedInvoice['paymentMethod']>('Τράπεζα');
  const [invStatus, setInvStatus] = useState<'Pending' | 'Paid'>('Pending');
  const [invNotes, setInvNotes] = useState('');

  const [showFixedModal, setShowFixedModal] = useState(false);
  const [editingFixedId, setEditingFixedId] = useState<number | null>(null);
  const [fixTitle, setFixTitle] = useState('');
  const [fixCategory, setFixCategory] = useState<FixedExpenseItem['category']>('Ενέργεια & Ύδρευση');
  const [fixBillingDay, setFixBillingDay] = useState<number>(1);
  const [fixAmount, setFixAmount] = useState<number>(0);
  const [fixVatRate, setFixVatRate] = useState<0 | 13 | 24>(24);
  const [fixPaymentMethod, setFixPaymentMethod] = useState<FixedExpenseItem['paymentMethod']>('Τράπεζα');
  const [fixStatus, setFixStatus] = useState<'Pending' | 'Paid'>('Pending');

  const filteredInvoices = useMemo(() => {
    return normalizedInvoices.filter((inv) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        inv.id.toLowerCase().includes(q) ||
        inv.supplier.toLowerCase().includes(q) ||
        (inv.notes || '').toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'ALL' || inv.status === statusFilter;
      const matchesCat = categoryFilter === 'ALL' || inv.category === categoryFilter;
      return matchesSearch && matchesStatus && matchesCat;
    });
  }, [normalizedInvoices, searchQuery, statusFilter, categoryFilter]);

  const metrics = useMemo(() => {
    const pendingInvoicesAmount = normalizedInvoices
      .filter((i) => i.status === 'Pending')
      .reduce((acc, i) => acc + i.amount, 0);

    const paidInvoicesAmount = normalizedInvoices
      .filter((i) => i.status === 'Paid')
      .reduce((acc, i) => acc + i.amount, 0);

    const invoicesVatTotal = normalizedInvoices.reduce((acc, i) => acc + (i.vat || 0), 0);

    const fixedMonthlyTotal = fixedList.reduce((acc, f) => acc + f.amount, 0);
    const fixedPendingTotal = fixedList
      .filter((f) => f.status === 'Pending')
      .reduce((acc, f) => acc + f.amount, 0);

    const fixedVatTotal = fixedList.reduce((acc, f) => {
      if (f.vatRate === 0) return acc;
      return acc + (f.amount * (f.vatRate / 100)) / (1 + f.vatRate / 100);
    }, 0);

    const monthlyTurnover = Number(currentMonthlyTurnover) || 0;
    const estDeliveryCommissionsMonthly = +(
      ((Number(platformCommissions?.efoodCommission) || 0) +
        (Number(platformCommissions?.woltCommission) || 0)) * 20
    ).toFixed(2);
    const estCogsMonthly = +((monthlyTurnover * (Number(primeCostMetrics?.cogsPct) || 0)) / 100).toFixed(2);
    const estPayrollMonthly = Number(storePayrollTotals?.trueMonthlyCost) || 0;
    const netMonthlyResult = +(
      monthlyTurnover -
      estDeliveryCommissionsMonthly -
      estCogsMonthly -
      estPayrollMonthly -
      fixedMonthlyTotal
    ).toFixed(2);

    return {
      pendingInvoicesAmount: +pendingInvoicesAmount.toFixed(2),
      paidInvoicesAmount: +paidInvoicesAmount.toFixed(2),
      totalInputVat: +(invoicesVatTotal + fixedVatTotal).toFixed(2),
      fixedMonthlyTotal: +fixedMonthlyTotal.toFixed(2),
      fixedPendingTotal: +fixedPendingTotal.toFixed(2),
      totalObligationsOpen: +(pendingInvoicesAmount + fixedPendingTotal).toFixed(2),
      monthlyTurnover,
      estDeliveryCommissionsMonthly,
      estCogsMonthly,
      estPayrollMonthly,
      netMonthlyResult
    };
  }, [normalizedInvoices, fixedList, currentMonthlyTurnover, platformCommissions, primeCostMetrics, storePayrollTotals]);

  const handleExportAccountantCsv = () => {
    const esc = (val: string | number) => {
      const str = String(val ?? '').replace(/"/g, '""');
      return `"${str}"`;
    };

    const fmtNum = (n: number) => Number(n || 0).toFixed(2).replace('.', ',');

    const rows: string[] = [
      [
        'ΕΝΟΤΗΤΑ',
        'ΚΩΔΙΚΟΣ / ΠΕΡΙΓΡΑΦΗ',
        'ΠΡΟΜΗΘΕΥΤΗΣ / ΚΑΤΗΓΟΡΙΑ',
        'ΗΜΕΡΟΜΗΝΙΑ / ΛΗΞΗ',
        'ΦΠΑ (€)',
        'ΠΟΣΟ (€)',
        'ΚΑΤΑΣΤΑΣΗ'
      ].map(esc).join(';'),
      [
        'P&L ΜΗΝΑ',
        'Τζίρος Μήνα',
        employerConfig?.storeName || 'Επιχείρηση',
        'Τρέχων Μήνας',
        fmtNum(0),
        fmtNum(metrics.monthlyTurnover),
        'Ενημερωτικό'
      ].map(esc).join(';'),
      [
        'P&L ΜΗΝΑ',
        'Εκτ. Προμήθειες Delivery',
        'Πλατφόρμες Delivery',
        'Τρέχων Μήνας',
        fmtNum(0),
        fmtNum(-metrics.estDeliveryCommissionsMonthly),
        'Ενημερωτικό'
      ].map(esc).join(';'),
      [
        'P&L ΜΗΝΑ',
        "Εκτ. Κόστος Α' Υλών (COGS)",
        'Αποθήκη / BOM',
        'Τρέχων Μήνας',
        fmtNum(0),
        fmtNum(-metrics.estCogsMonthly),
        'Ενημερωτικό'
      ].map(esc).join(';'),
      [
        'P&L ΜΗΝΑ',
        'Εκτ. Μισθοδοσία & Εισφορές',
        'Προσωπικό',
        'Τρέχων Μήνας',
        fmtNum(0),
        fmtNum(-metrics.estPayrollMonthly),
        'Ενημερωτικό'
      ].map(esc).join(';'),
      [
        'P&L ΜΗΝΑ',
        'Μηνιαία Πάγια Έξοδα',
        'Λειτουργικά Έξοδα',
        'Τρέχων Μήνας',
        fmtNum(metrics.totalInputVat),
        fmtNum(-metrics.fixedMonthlyTotal),
        'Ενημερωτικό'
      ].map(esc).join(';'),
      [
        'P&L ΜΗΝΑ',
        'Εκτιμώμενο Καθαρό Αποτέλεσμα Μήνα',
        'Σύνολο P&L',
        'Τρέχων Μήνας',
        fmtNum(0),
        fmtNum(metrics.netMonthlyResult),
        'Σύνοψη'
      ].map(esc).join(';')
    ];

    normalizedInvoices.forEach((inv) => {
      rows.push(
        [
          'ΤΙΜΟΛΟΓΙΟ',
          inv.id,
          `${inv.supplier} (${inv.category})`,
          `${inv.date} / ${inv.dueDate}`,
          fmtNum(inv.vat),
          fmtNum(inv.amount),
          inv.status
        ].map(esc).join(';')
      );
    });

    fixedList.forEach((fix) => {
      rows.push(
        [
          'ΠΑΓΙΟ',
          fix.title,
          fix.category,
          `Κάθε ${fix.billingDay}η`,
          fmtNum(0),
          fmtNum(fix.amount),
          fix.status
        ].map(esc).join(';')
      );
    });

    const csvContent = '\uFEFF' + rows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Anafora_Logistiriou_${employerConfig?.afm || 'workspace'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Κατέβηκε η αναφορά λογιστηρίου (.csv).');
  };

  const handleOpenNewInvoice = () => {
    setEditingInvoiceOriginalId(null);
    setInvCode('');
    setInvSupplier('');
    setInvCategory('Πρώτες Ύλες & Καφέδες');
    setInvDate(new Date().toLocaleDateString('el-GR'));
    setInvDueDate('');
    setInvAmount(0);
    setInvVat(0);
    setInvPaymentMethod('Τράπεζα');
    setInvStatus('Pending');
    setInvNotes('');
    setShowInvoiceModal(true);
  };

  const handleOpenEditInvoice = (inv: ManagedInvoice) => {
    setEditingInvoiceOriginalId(inv.id);
    setInvCode(inv.id);
    setInvSupplier(inv.supplier);
    setInvCategory(inv.category);
    setInvDate(inv.date);
    setInvDueDate(inv.dueDate);
    setInvAmount(inv.amount);
    setInvVat(inv.vat);
    setInvPaymentMethod(inv.paymentMethod);
    setInvStatus(inv.status);
    setInvNotes(inv.notes || '');
    setShowInvoiceModal(true);
  };

  const handleSaveInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invCode.trim() || !invSupplier.trim()) {
      notify('Συμπληρώστε αριθμό παραστατικού και προμηθευτή.');
      return;
    }

    const updatedRecord: ManagedInvoice = {
      id: invCode.trim(),
      supplier: invSupplier.trim(),
      category: invCategory,
      date: invDate,
      dueDate: invDueDate,
      amount: Math.max(0, Number(invAmount) || 0),
      vat: Math.max(0, Number(invVat) || 0),
      status: invStatus,
      paymentMethod: invPaymentMethod,
      notes: invNotes.trim()
    };

    if (editingInvoiceOriginalId) {
      setInvoices(
        normalizedInvoices.map((item) =>
          item.id === editingInvoiceOriginalId ? updatedRecord : item
        )
      );
      notify(`Το τιμολόγιο ${updatedRecord.id} ενημερώθηκε.`);
    } else {
      setInvoices([updatedRecord, ...normalizedInvoices]);
      notify(`Το τιμολόγιο ${updatedRecord.id} καταχωρήθηκε.`);
    }

    setShowInvoiceModal(false);
    setEditingInvoiceOriginalId(null);
  };

  const handleToggleInvoiceStatus = (id: string) => {
    const updated = normalizedInvoices.map((i) => {
      if (i.id === id) {
        const nextStatus: 'Pending' | 'Paid' = i.status === 'Pending' ? 'Paid' : 'Pending';
        notify(
          nextStatus === 'Paid'
            ? `Το τιμολόγιο ${id} εξοφλήθηκε.`
            : `Το τιμολόγιο ${id} τέθηκε σε εκκρεμότητα.`
        );
        return { ...i, status: nextStatus };
      }
      return i;
    });
    setInvoices(updated);
  };

  const handleDeleteInvoice = (id: string) => {
    setInvoices(normalizedInvoices.filter((i) => i.id !== id));
    notify(`Το τιμολόγιο ${id} διαγράφηκε.`);
  };

  const handleOpenNewFixed = () => {
    setEditingFixedId(null);
    setFixTitle('');
    setFixCategory('Ενέργεια & Ύδρευση');
    setFixBillingDay(1);
    setFixAmount(0);
    setFixVatRate(24);
    setFixPaymentMethod('Τράπεζα');
    setFixStatus('Pending');
    setShowFixedModal(true);
  };

  const handleOpenEditFixed = (item: FixedExpenseItem) => {
    setEditingFixedId(item.id);
    setFixTitle(item.title);
    setFixCategory(item.category);
    setFixBillingDay(item.billingDay);
    setFixAmount(item.amount);
    setFixVatRate(item.vatRate);
    setFixPaymentMethod(item.paymentMethod);
    setFixStatus(item.status);
    setShowFixedModal(true);
  };

  const handleSaveFixedExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fixTitle.trim()) {
      notify('Συμπληρώστε περιγραφή παγίου.');
      return;
    }

    const payload: FixedExpenseItem = {
      id: editingFixedId ?? Date.now(),
      title: fixTitle.trim(),
      category: fixCategory,
      billingDay: Math.min(31, Math.max(1, Number(fixBillingDay) || 1)),
      amount: Math.max(0, Number(fixAmount) || 0),
      vatRate: fixVatRate,
      paymentMethod: fixPaymentMethod,
      status: fixStatus
    };

    if (editingFixedId !== null) {
      setFixedList((prev) => prev.map((f) => (f.id === editingFixedId ? payload : f)));
      notify(`Το πάγιο "${payload.title}" ενημερώθηκε.`);
    } else {
      setFixedList((prev) => [payload, ...prev]);
      setActiveSection('fixed');
      notify(`Προστέθηκε το πάγιο "${payload.title}".`);
    }
    setShowFixedModal(false);
    setEditingFixedId(null);
  };

  const handleToggleFixedStatus = (id: number) => {
    setFixedList((prev) =>
      prev.map((f) => {
        if (f.id === id) {
          const next: 'Pending' | 'Paid' = f.status === 'Pending' ? 'Paid' : 'Pending';
          notify(next === 'Paid' ? `Εξοφλήθηκε το πάγιο "${f.title}".` : `Σε εκκρεμότητα το πάγιο "${f.title}".`);
          return { ...f, status: next };
        }
        return f;
      })
    );
  };

  const handleDeleteFixedExpense = (id: number, title: string) => {
    setFixedList((prev) => prev.filter((f) => f.id !== id));
    notify(`Διαγράφηκε το πάγιο "${title}".`);
  };

  const pnlItems = [
    { label: 'Τζίρος Μήνα', value: `+${metrics.monthlyTurnover.toFixed(2)} €`, tone: 'text-emerald-400' },
    { label: 'Delivery', value: `-${metrics.estDeliveryCommissionsMonthly.toFixed(2)} €`, tone: 'text-slate-300' },
    { label: "Α' Ύλες", value: `-${metrics.estCogsMonthly.toFixed(2)} €`, tone: 'text-slate-300' },
    { label: 'Μισθοδοσία', value: `-${metrics.estPayrollMonthly.toFixed(2)} €`, tone: 'text-slate-300' },
    { label: 'Πάγια', value: `-${metrics.fixedMonthlyTotal.toFixed(2)} €`, tone: 'text-slate-300' },
  ];

  return (
    <div className="space-y-5 text-slate-100">

      {/* Header & Clean Action Bar */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-extrabold text-white tracking-tight">
              Οικονομικά & Πάγια
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Τιμολόγια προμηθευτών, μηνιαία πάγια και μηνιαία εικόνα κερδοφορίας.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportAccountantCsv}
              className="px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-200 border border-slate-700/70 font-semibold text-xs inline-flex items-center gap-1.5 transition"
            >
              <Download className="h-3.5 w-3.5 text-slate-400" />
              <span>CSV Λογιστηρίου</span>
            </button>

            <button
              type="button"
              onClick={handleOpenNewFixed}
              className="px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-200 border border-slate-700/70 font-semibold text-xs inline-flex items-center gap-1.5 transition"
            >
              <Plus className="h-3.5 w-3.5 text-slate-400" />
              <span>Νέο Πάγιο</span>
            </button>

            <button
              type="button"
              onClick={handleOpenNewInvoice}
              className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs inline-flex items-center gap-1.5 transition"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Νέο Τιμολόγιο</span>
            </button>
          </div>
        </div>

        {/* 4 Minimal KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80">
            <span className="text-[11px] font-medium text-slate-400 block">Ανοιχτά Τιμολόγια</span>
            <p className="text-xl font-black text-white mt-1 font-mono">
              {metrics.pendingInvoicesAmount.toFixed(2)} €
            </p>
            <span className="text-[11px] text-slate-500 block mt-0.5">
              Εξοφλημένα: {metrics.paidInvoicesAmount.toFixed(2)} €
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80">
            <span className="text-[11px] font-medium text-slate-400 block">Μηνιαία Πάγια</span>
            <p className="text-xl font-black text-white mt-1 font-mono">
              {metrics.fixedMonthlyTotal.toFixed(2)} €
            </p>
            <span className="text-[11px] text-slate-500 block mt-0.5">
              Εκκρεμή: {metrics.fixedPendingTotal.toFixed(2)} €
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80">
            <span className="text-[11px] font-medium text-slate-400 block">Συνολικές Οφειλές</span>
            <p className={`text-xl font-black mt-1 font-mono ${metrics.totalObligationsOpen > 0 ? 'text-amber-400' : 'text-white'}`}>
              {metrics.totalObligationsOpen.toFixed(2)} €
            </p>
            <span className="text-[11px] text-slate-500 block mt-0.5">
              Τιμολόγια & πάγια σε εκκρεμότητα
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800/80">
            <span className="text-[11px] font-medium text-slate-400 block">ΦΠΑ Εισροών</span>
            <p className="text-xl font-black text-white mt-1 font-mono">
              {metrics.totalInputVat.toFixed(2)} €
            </p>
            <span className="text-[11px] text-slate-500 block mt-0.5">
              Εκτίμηση τρέχοντος μήνα
            </span>
          </div>
        </div>

        {/* Clean P&L Strip */}
        <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono">
            {pnlItems.map((item) => (
              <div key={item.label} className="flex items-center gap-1.5">
                <span className="text-slate-400 font-sans text-[11px]">{item.label}:</span>
                <span className={`font-bold ${item.tone}`}>{item.value}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between xl:justify-end gap-2 pt-2 xl:pt-0 border-t xl:border-t-0 border-slate-800/80 font-mono">
            <span className="text-[11px] font-sans text-slate-400">Καθαρό Μήνα:</span>
            <span
              className={`text-sm font-black ${
                metrics.netMonthlyResult >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {metrics.netMonthlyResult >= 0 ? '+' : ''}
              {metrics.netMonthlyResult.toFixed(2)} €
            </span>
          </div>
        </div>
      </div>

      {/* Sub-Tabs Switcher */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveSection('invoices')}
          className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 border transition ${
            activeSection === 'invoices'
              ? 'bg-emerald-500 text-slate-950 border-emerald-400'
              : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:text-white'
          }`}
        >
          <Receipt className="h-3.5 w-3.5" />
          <span>Τιμολόγια ({normalizedInvoices.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('fixed')}
          className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 border transition ${
            activeSection === 'fixed'
              ? 'bg-emerald-500 text-slate-950 border-emerald-400'
              : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:text-white'
          }`}
        >
          <CalendarClock className="h-3.5 w-3.5" />
          <span>Μηνιαία Πάγια ({fixedList.length})</span>
        </button>
      </div>

      {/* Section 1: Suppliers Invoices */}
      {activeSection === 'invoices' && (
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="h-3.5 w-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Αναζήτηση παραστατικού ή προμηθευτή..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:border-emerald-500/60 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 focus:outline-none"
              >
                <option value="ALL">Όλες οι κατηγορίες</option>
                <option value="Πρώτες Ύλες & Καφέδες">Πρώτες Ύλες & Καφέδες</option>
                <option value="Συσκευασία & Αναλώσιμα">Συσκευασία & Αναλώσιμα</option>
                <option value="Εξοπλισμός & Συντήρηση">Εξοπλισμός & Συντήρηση</option>
                <option value="Λοιπά Τιμολόγια">Λοιπά Τιμολόγια</option>
              </select>

              <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 gap-1">
                {(['ALL', 'Pending', 'Paid'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] transition ${
                      statusFilter === st
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {st === 'ALL' ? 'Όλα' : st === 'Pending' ? 'Εκκρεμεί' : 'Εξοφλημένα'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/70 text-slate-400 border-b border-slate-800 text-[11px]">
                <tr>
                  <th className="p-3">Παραστατικό</th>
                  <th className="p-3">Προμηθευτής</th>
                  <th className="p-3">Ημερομηνία</th>
                  <th className="p-3">Τρόπος</th>
                  <th className="p-3 text-right">ΦΠΑ</th>
                  <th className="p-3 text-right">Ποσό</th>
                  <th className="p-3 text-center">Κατάσταση</th>
                  <th className="p-3 text-right">Ενέργειες</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-500">
                      Δεν υπάρχουν τιμολόγια. Πατήστε «Νέο Τιμολόγιο» για να προσθέσετε.
                    </td>
                  </tr>
                ) : (
                  filteredInvoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-900/40 transition">
                      <td className="p-3 font-mono font-bold text-white">
                        <span>{inv.id}</span>
                        {inv.notes && (
                          <span className="text-[10px] text-slate-500 font-sans block truncate max-w-[150px]">
                            {inv.notes}
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        <span className="text-slate-200 font-semibold block">{inv.supplier}</span>
                        <span className="text-[10px] text-slate-500">{inv.category}</span>
                      </td>
                      <td className="p-3 font-mono text-slate-400">
                        <span className="block">{inv.date}</span>
                        {inv.dueDate && (
                          <span className="text-[10px] text-slate-500 block">Λήξη: {inv.dueDate}</span>
                        )}
                      </td>
                      <td className="p-3 text-slate-300">{inv.paymentMethod}</td>
                      <td className="p-3 font-mono text-right text-slate-400">{(inv.vat || 0).toFixed(2)} €</td>
                      <td className="p-3 font-mono font-bold text-right text-white">
                        {inv.amount.toFixed(2)} €
                      </td>
                      <td className="p-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                            inv.status === 'Paid'
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                              : 'bg-amber-500/10 text-amber-400 border-amber-500/25'
                          }`}
                        >
                          {inv.status === 'Paid' ? 'Εξοφλημένο' : 'Εκκρεμεί'}
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleInvoiceStatus(inv.id)}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-800/80 hover:bg-slate-800 text-slate-200 border border-slate-700/70 transition"
                        >
                          {inv.status === 'Paid' ? 'Εκκρεμές' : 'Εξόφληση'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEditInvoice(inv)}
                          className="p-1.5 rounded-lg bg-slate-800/80 text-slate-300 hover:text-white border border-slate-700/70 transition inline-flex items-center"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteInvoice(inv.id)}
                          className="p-1.5 rounded-lg bg-slate-800/80 text-slate-400 hover:text-rose-400 border border-slate-700/70 transition inline-flex items-center"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Section 2: Monthly Fixed Costs */}
      {activeSection === 'fixed' && (
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300">
              Σύνολο Μηνιαίων Παγίων
            </span>
            <span className="text-sm font-mono font-black text-white">
              {metrics.fixedMonthlyTotal.toFixed(2)} €
            </span>
          </div>

          <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/70 text-slate-400 border-b border-slate-800 text-[11px]">
                <tr>
                  <th className="p-3">Περιγραφή</th>
                  <th className="p-3">Κατηγορία</th>
                  <th className="p-3 text-center">Ημέρα</th>
                  <th className="p-3">Τρόπος</th>
                  <th className="p-3 text-right">Ποσό</th>
                  <th className="p-3 text-center">Κατάσταση</th>
                  <th className="p-3 text-right">Ενέργειες</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {fixedList.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-500">
                      Δεν υπάρχουν πάγια έξοδα. Πατήστε «Νέο Πάγιο» για να προσθέσετε.
                    </td>
                  </tr>
                ) : (
                  fixedList.map((fix) => (
                    <tr key={fix.id} className="hover:bg-slate-900/40 transition">
                      <td className="p-3 font-semibold text-white">{fix.title}</td>
                      <td className="p-3 text-slate-400">{fix.category}</td>
                      <td className="p-3 text-center font-mono text-slate-300">Κάθε {fix.billingDay}η</td>
                      <td className="p-3 text-slate-300">{fix.paymentMethod}</td>
                      <td className="p-3 font-mono font-bold text-right text-white">{fix.amount.toFixed(2)} €</td>
                      <td className="p-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                            fix.status === 'Paid'
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                              : 'bg-amber-500/10 text-amber-400 border-amber-500/25'
                          }`}
                        >
                          {fix.status === 'Paid' ? 'Εξοφλημένο' : 'Εκκρεμεί'}
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleFixedStatus(fix.id)}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-800/80 hover:bg-slate-800 text-slate-200 border border-slate-700/70 transition"
                        >
                          {fix.status === 'Paid' ? 'Εκκρεμές' : 'Εξόφληση'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEditFixed(fix)}
                          className="p-1.5 rounded-lg bg-slate-800/80 text-slate-300 hover:text-white border border-slate-700/70 transition inline-flex items-center"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteFixedExpense(fix.id, fix.title)}
                          className="p-1.5 rounded-lg bg-slate-800/80 text-slate-400 hover:text-rose-400 border border-slate-700/70 transition inline-flex items-center"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal 1: Καταχώρηση / Επεξεργασία Τιμολογίου */}
      {showInvoiceModal && (
<div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
  <form
    onSubmit={handleSaveFixedExpense}
    className="bg-slate-900 border border-slate-600/80 rounded-2xl p-6 w-full max-w-sm space-y-4 shadow-2xl"
  >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-emerald-400" />
                <h3 className="text-sm font-extrabold text-white">
                  {editingInvoiceOriginalId ? 'Επεξεργασία Τιμολογίου' : 'Νέο Τιμολόγιο'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowInvoiceModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Αρ. Παραστατικού *</label>
                <input
                  type="text"
                  required
                  value={invCode}
                  onChange={(e) => setInvCode(e.target.value)}
                  placeholder="π.χ. ΤΔΑ-104"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono focus:border-emerald-500/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Προμηθευτής *</label>
                <input
                  type="text"
                  required
                  value={invSupplier}
                  onChange={(e) => setInvSupplier(e.target.value)}
                  placeholder="Όνομα προμηθευτή"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:border-emerald-500/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Κατηγορία</label>
                <select
                  value={invCategory}
                  onChange={(e) => setInvCategory(e.target.value as ManagedInvoice['category'])}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none"
                >
                  <option value="Πρώτες Ύλες & Καφέδες">Πρώτες Ύλες & Καφέδες</option>
                  <option value="Συσκευασία & Αναλώσιμα">Συσκευασία & Αναλώσιμα</option>
                  <option value="Εξοπλισμός & Συντήρηση">Εξοπλισμός & Συντήρηση</option>
                  <option value="Λοιπά Τιμολόγια">Λοιπά Τιμολόγια</option>
                </select>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Τρόπος Πληρωμής</label>
                <select
                  value={invPaymentMethod}
                  onChange={(e) => setInvPaymentMethod(e.target.value as ManagedInvoice['paymentMethod'])}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none"
                >
                  <option value="Τράπεζα">Τράπεζα</option>
                  <option value="Μετρητά">Μετρητά</option>
                  <option value="Κάρτα Εταιρείας">Κάρτα Εταιρείας</option>
                  <option value="IRIS / Άμεση">IRIS / Άμεση</option>
                </select>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Σύνολο (€) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={invAmount}
                  onChange={(e) => setInvAmount(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono font-bold focus:border-emerald-500/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">ΦΠΑ (€)</label>
                <input
                  type="number"
                  step="0.01"
                  value={invVat}
                  onChange={(e) => setInvVat(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 font-mono focus:border-emerald-500/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Ημερομηνία Λήξης</label>
                <input
                  type="date"
                  value={invDueDate}
                  onChange={(e) => setInvDueDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 font-mono focus:outline-none"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Κατάσταση</label>
                <select
                  value={invStatus}
                  onChange={(e) => setInvStatus(e.target.value as 'Pending' | 'Paid')}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none"
                >
                  <option value="Pending">Εκκρεμεί</option>
                  <option value="Paid">Εξοφλημένο</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="text-slate-300 font-semibold block mb-1">Σημείωση</label>
                <input
                  type="text"
                  value={invNotes}
                  onChange={(e) => setInvNotes(e.target.value)}
                  placeholder="Προαιρετική σημείωση"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:border-emerald-500/60 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowInvoiceModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 text-xs font-semibold transition"
              >
                Ακύρωση
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold transition"
              >
                Αποθήκευση
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal 2: Καταχώρηση / Επεξεργασία Παγίου Εξόδου */}
{/* Modal 2: Καταχώρηση / Επεξεργασία Παγίου Εξόδου */}
      {showFixedModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveFixedExpense}
            className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-slate-700/80 rounded-3xl w-full max-w-md shadow-[0_24px_70px_rgba(0,0,0,0.75)]"
          >
            {/* Subtle top accent bar */}
            <div className="h-1 w-full bg-gradient-to-r from-emerald-500 via-teal-400 to-sky-500" />

            <div className="p-6 space-y-5">
              {/* Header */}
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-800/90">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                    <Landmark className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white tracking-tight">
                      {editingFixedId !== null ? 'Επεξεργασία Παγίου' : 'Νέο Μηνιαίο Πάγιο'}
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Επαναλαμβανόμενο έξοδο λειτουργίας
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowFixedModal(false)}
                  aria-label="Κλείσιμο παραθύρου"
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 border border-transparent hover:border-slate-700/70 transition"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Fields */}
              <div className="space-y-4 text-xs">
                <div>
                  <label className="text-slate-200 font-bold block mb-1.5">
                    Περιγραφή Παγίου <span className="text-emerald-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={fixTitle}
                    onChange={(e) => setFixTitle(e.target.value)}
                    placeholder="π.χ. Ενοίκιο, Ρεύμα, Λογιστής"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-800 hover:border-slate-700 text-white placeholder:text-slate-500 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/25 focus:outline-none transition"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-7">
                    <label className="text-slate-200 font-bold block mb-1.5">Κατηγορία</label>
                    <select
                      value={fixCategory}
                      onChange={(e) => setFixCategory(e.target.value as FixedExpenseItem['category'])}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950/90 border border-slate-800 hover:border-slate-700 text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/25 focus:outline-none transition"
                    >
                      <option value="Ενοίκιο">Ενοίκιο</option>
                      <option value="Ενέργεια & Ύδρευση">Ενέργεια & Ύδρευση</option>
                      <option value="Λογιστήριο & Νομικά">Λογιστήριο & Νομικά</option>
                      <option value="Τηλεπικοινωνίες & POS">Τηλεπικοινωνίες & POS</option>
                      <option value="Ασφάλιστρα & Άδειες">Ασφάλιστρα & Άδειες</option>
                    </select>
                  </div>

                  <div className="sm:col-span-5">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-slate-200 font-bold">Ημέρα Μήνα</label>
                      <span className="text-[10px] font-mono text-slate-500">1–31</span>
                    </div>
                    <input
                      type="number"
                      min="1"
                      max="31"
                      value={fixBillingDay}
                      onChange={(e) => setFixBillingDay(parseInt(e.target.value, 10) || 1)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950/90 border border-slate-800 hover:border-slate-700 text-white font-mono focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/25 focus:outline-none transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-7">
                    <label className="text-slate-200 font-bold block mb-1.5">
                      Ποσό (€) <span className="text-emerald-400">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={fixAmount}
                        onChange={(e) => setFixAmount(parseFloat(e.target.value) || 0)}
                        className="w-full pl-3.5 pr-8 py-2.5 rounded-xl bg-slate-950/90 border border-slate-800 hover:border-slate-700 text-emerald-300 font-mono font-bold focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/25 focus:outline-none transition"
                      />
                      <span className="text-slate-500 font-mono text-xs absolute right-3 top-1/2 -translate-y-1/2">
                        €
                      </span>
                    </div>
                  </div>

                  <div className="sm:col-span-5">
                    <label className="text-slate-200 font-bold block mb-1.5">ΦΠΑ</label>
                    <select
                      value={fixVatRate}
                      onChange={(e) => setFixVatRate(Number(e.target.value) as 0 | 13 | 24)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950/90 border border-slate-800 hover:border-slate-700 text-slate-100 font-mono focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/25 focus:outline-none transition"
                    >
                      <option value={0}>0%</option>
                      <option value={13}>13%</option>
                      <option value={24}>24%</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-800/90">
                <button
                  type="button"
                  onClick={() => setShowFixedModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/70 text-xs font-bold transition"
                >
                  Ακύρωση
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 text-xs font-black shadow-lg shadow-emerald-500/20 transition"
                >
                  {editingFixedId !== null ? 'Αποθήκευση Αλλαγών' : 'Αποθήκευση Παγίου'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}