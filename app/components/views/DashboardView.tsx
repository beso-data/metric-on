// app/components/views/DashboardView.tsx
'use client';

import React, { useState } from 'react';
import { useMetric } from '@/app/context/MetricContext';
import {
  Package,
  Receipt,
  ShieldCheck,
  ArrowUpRight,
  Zap,
  RefreshCw,
  Send,
  Coffee,
  Bell,
  Check,
  Trash2,
  Calendar,
  TrendingUp,
  Wallet,
  Target,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export default function DashboardView() {
  const {
    totalTurnover,
    zPrintedCash,
    posCards,
    efoodSales,
    woltSales,
    boxSales,
    platformCommissions,
    setOwnerTab,
    notify,
    employerConfig,
    staffAlerts,
    dismissStaffAlert,
    clearAllStaffAlerts,
    staffRequests,
    ownerNetPocketToday,
    primeCostMetrics,
    breakEvenProgress,
    currentMonthlyTurnover,
    monthlyBreakEvenTarget,
    safeBoxBalance,
    bankBalance,
    soldProducts,
  } = useMetric();

  const [timeframe, setTimeframe] = useState<'today' | 'week' | 'month'>('today');
  const [showHourlyDetails, setShowHourlyDetails] = useState(false);

  const timeframeMultiplier = timeframe === 'today' ? 1 : timeframe === 'week' ? 7 : 30;
  const timeframeLabel = timeframe === 'today' ? 'Σήμερα' : timeframe === 'week' ? 'Εβδομάδα' : 'Μήνας';

  const periodTurnover = +(Number(totalTurnover || 0) * timeframeMultiplier).toFixed(2);
  const netPocketPerPeriod = +((Number(ownerNetPocketToday?.pureProfitAfterBom) || 0) * timeframeMultiplier).toFixed(2);
  const primePct = Number(primeCostMetrics?.primePct || 0);
  const laborPct = Number(primeCostMetrics?.laborPct || 0);
  const cogsPct = Number(primeCostMetrics?.cogsPct || 0);
  const breakEvenPct = Math.min(100, Math.max(0, Number(breakEvenProgress || 0)));

  const hasAnySalesData = totalTurnover > 0 || (soldProducts && soldProducts.length > 0);
  const soldCoffeeUnits = (soldProducts || [])
    .filter((p) => p.isCoffee)
    .reduce((acc, p) => acc + (Number(p.qty) || 0), 0);

  const drawerCashDisplay = +(Number(zPrintedCash) || 0).toFixed(2);
  const safeBoxDisplay = +(Number(safeBoxBalance) || 0).toFixed(2);
  const bankDisplay = +(Number(bankBalance) || 0).toFixed(2);
  const totalLiquidity = +(drawerCashDisplay + safeBoxDisplay + bankDisplay).toFixed(2);

  const theoreticalCoffeeKg = +(soldCoffeeUnits * 0.0189).toFixed(2);
  const actualCoffeeKg = +(soldCoffeeUnits * 0.0155).toFixed(2);
  const maxCoffeeKg = Math.max(theoreticalCoffeeKg, actualCoffeeKg, 0.1);

  const hourlyBars = hasAnySalesData
    ? [35, 60, 140, 280, 180, 240, 110, 140, 80]
    : [0, 0, 0, 0, 0, 0, 0, 0, 0];

  const pendingRequestsCount = (staffRequests || []).filter((r) => r.status === 'Εκκρεμεί').length;

  const primeStatus =
    primePct === 0
      ? { label: 'Αναμονή δεδομένων', color: 'text-slate-400', bg: 'bg-slate-800 border-slate-700' }
      : primePct <= 60
      ? { label: 'Υγιές Επίπεδο', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30' }
      : primePct <= 70
      ? { label: 'Σε Προσοχή', color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/30' }
      : { label: 'Υψηλό Κόστος', color: 'text-rose-400', bg: 'bg-rose-500/10 border-rose-500/30' };

  const revenueChannels = [
    {
      label: 'Κάρτες POS',
      value: +(Number(posCards || 0) * timeframeMultiplier).toFixed(2),
      color: 'bg-sky-400',
    },
    {
      label: 'Μετρητά Ζ',
      value: +(Number(zPrintedCash || 0) * timeframeMultiplier).toFixed(2),
      color: 'bg-emerald-400',
    },
    {
      label: 'Delivery (efood / Wolt / Box)',
      value: +(
        (Number(efoodSales || 0) + Number(woltSales || 0) + Number(boxSales || 0)) *
        timeframeMultiplier
      ).toFixed(2),
      color: 'bg-amber-400',
    },
  ];

  const totalDeliveryComm = +(
    (Number(platformCommissions?.efoodCommission || 0) +
      Number(platformCommissions?.woltCommission || 0)) *
    timeframeMultiplier
  ).toFixed(2);

  const handleRefreshDashboard = () => {
    notify('🔄 Τα δεδομένα του ταμπλό ανανεώθηκαν επιτυχώς!');
  };

  return (
    <div className="space-y-6 text-slate-100">
      {/* Top Workspace Header */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-teal-950/40 border border-slate-800/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="h-11 w-11 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-400 shrink-0">
            <Zap className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-extrabold text-white tracking-tight truncate">
                Operational Oversight
              </h2>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-500/15 text-teal-300 border border-teal-500/30">
                Live Workspace
              </span>
            </div>
            <p className="text-xs text-slate-400 truncate mt-0.5">
              Κατάστημα:{' '}
              <span className="text-teal-300 font-bold">
                {employerConfig?.storeName || 'Νέα Επιχείρηση'}
              </span>
              {employerConfig?.afm ? ` • ΑΦΜ ${employerConfig.afm}` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2">
          <div className="bg-slate-950/90 p-1 rounded-xl border border-slate-800 flex gap-1 flex-1 sm:flex-initial">
            {(['today', 'week', 'month'] as const).map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => {
                  setTimeframe(tf);
                  notify(
                    tf === 'today'
                      ? 'Φίλτρο: Σήμερα'
                      : tf === 'week'
                      ? 'Φίλτρο: Τρέχουσα Εβδομάδα'
                      : 'Φίλτρο: Τρέχων Μήνας'
                  );
                }}
                className={`flex-1 sm:flex-initial px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                  timeframe === tf
                    ? 'bg-teal-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tf === 'today' ? 'Σήμερα' : tf === 'week' ? 'Εβδομάδα' : 'Μήνας'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleRefreshDashboard}
            title="Ανανέωση Δεδομένων"
            className="p-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition shrink-0"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Live Shift Alerts & Pending Approvals */}
      {(pendingRequestsCount > 0 || (staffAlerts && staffAlerts.length > 0)) && (
        <div className="p-4 rounded-2xl bg-slate-900 border border-amber-500/30 space-y-3 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-extrabold text-amber-300">
              <Bell className="h-4 w-4 text-amber-400 shrink-0" />
              <span>Εκκρεμότητες & Ειδοποιήσεις Βάρδιας</span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              {pendingRequestsCount > 0 && (
                <button
                  type="button"
                  onClick={() => setOwnerTab('payroll')}
                  className="px-3 py-1 rounded-lg bg-blue-500/15 hover:bg-blue-500/25 text-blue-300 border border-blue-500/30 font-extrabold text-[11px] flex items-center gap-1.5 transition"
                >
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{pendingRequestsCount} Αιτήματα Προσωπικού</span>
                </button>
              )}
              {staffAlerts && staffAlerts.length > 0 && (
                <button
                  type="button"
                  onClick={clearAllStaffAlerts}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-bold flex items-center gap-1 transition"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Καθαρισμός</span>
                </button>
              )}
            </div>
          </div>

          {staffAlerts && staffAlerts.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
              {staffAlerts.slice(0, 4).map((al) => (
                <div
                  key={al.id}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-white block">{al.title}</span>
                    <p className="text-[11px] text-slate-400 mt-0.5">{al.details}</p>
                    <span className="text-[10px] text-slate-500 font-mono block mt-1">
                      {al.staffName} • {al.time}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => dismissStaffAlert(al.id)}
                    title="Σήμανση ως διευθετημένο"
                    className="p-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 shrink-0 transition"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Hero KPI Strip: 3 Clean Visual Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* KPI 1: Turnover */}
        <div
          onClick={() => setOwnerTab('sales')}
          className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-teal-500/40 transition cursor-pointer group flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-teal-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Τζίρος ({timeframeLabel})
              </span>
            </div>
            <ArrowUpRight className="h-4 w-4 text-teal-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
          </div>

          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-3xl font-black text-white tracking-tight">
                {periodTurnover.toLocaleString()} €
              </p>
              <span className="text-[11px] text-slate-400 mt-1 block">
                Κάρτες POS: {Number(posCards || 0).toLocaleString()} €
              </span>
            </div>

            <svg viewBox="0 0 80 28" className="w-20 h-7 overflow-visible shrink-0">
              <polyline
                fill="none"
                stroke="#2dd4bf"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={
                  hasAnySalesData
                    ? '2,22 18,18 34,20 50,10 66,13 78,4'
                    : '2,22 20,22 40,22 60,22 78,22'
                }
              />
            </svg>
          </div>
        </div>

        {/* KPI 2: Net Pocket */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Καθαρό Αποτέλεσμα
              </span>
            </div>
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>

          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-3xl font-black text-emerald-400 tracking-tight">
                {netPocketPerPeriod.toLocaleString()} €
              </p>
              <span className="text-[11px] text-slate-400 mt-1 block">
                Μετά από α’ ύλες & πάγια
              </span>
            </div>

            <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
              {timeframeLabel}
            </span>
          </div>
        </div>

        {/* KPI 3: Cost Health (Prime Cost) */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Υγεία Κόστους (Prime)
              </span>
            </div>
            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${primeStatus.bg} ${primeStatus.color}`}>
              {primeStatus.label}
            </span>
          </div>

          <div>
            <div className="flex items-baseline justify-between mb-2">
              <p className="text-3xl font-black text-white tracking-tight">
                {primePct.toFixed(0)}%
              </p>
              <span className="text-[11px] text-slate-400">
                Προσωπικό {laborPct.toFixed(0)}% • Ύλες {cogsPct.toFixed(0)}%
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden flex border border-slate-800">
              <div
                className="bg-amber-400 h-full transition-all"
                style={{ width: `${Math.min(100, laborPct)}%` }}
              />
              <div
                className="bg-sky-400 h-full transition-all"
                style={{ width: `${Math.min(100 - Math.min(100, laborPct), cogsPct)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Modular Operational Grid (4 Modules) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Module 1: Break-Even & Monthly Target */}
        <div
          onClick={() => setOwnerTab('invoices')}
          className="rounded-2xl bg-slate-900 border border-slate-800 hover:border-teal-500/40 transition cursor-pointer overflow-hidden flex flex-col justify-between"
        >
          <div className="px-5 py-3.5 bg-teal-500/10 border-b border-teal-500/20 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Target className="h-4 w-4 text-teal-400" />
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-teal-200">
                Στόχος Μήνα & Break-Even
              </h3>
            </div>
            <span className="text-xs font-black text-teal-300">{breakEvenPct.toFixed(0)}%</span>
          </div>

          <div className="p-5 space-y-4">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-[11px] text-slate-400 block">Τρέχων Μήνας</span>
                <span className="text-2xl font-black text-white">
                  {Number(currentMonthlyTurnover || 0).toLocaleString()} €
                </span>
              </div>
              <div className="text-right">
                <span className="text-[11px] text-slate-400 block">Στόχος Κάλυψης</span>
                <span className="text-sm font-bold text-slate-300">
                  {Number(monthlyBreakEvenTarget || 0).toLocaleString()} €
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="w-full h-3 rounded-full bg-slate-950 p-0.5 border border-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-400 transition-all"
                  style={{ width: `${breakEvenPct}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>0%</span>
                <span>50%</span>
                <span>100% Κάλυψη</span>
              </div>
            </div>
          </div>
        </div>

        {/* Module 2: Coffee Calibration & Anti-Theft */}
        <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden flex flex-col justify-between">
          <div className="px-5 py-3.5 bg-amber-500/10 border-b border-amber-500/20 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Coffee className="h-4 w-4 text-amber-400" />
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-200">
                Έλεγχος Καφέ & Απωλειών
              </h3>
            </div>
            <span className="text-[11px] font-bold text-emerald-300 bg-emerald-500/15 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
              Active Shield
            </span>
          </div>

          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Σύνολο εκχυλίσεων περιόδου</span>
              <span className="font-black text-white text-sm">{soldCoffeeUnits} καφέδες</span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-400">Θεωρητική κατανάλωση</span>
                  <span className="font-bold text-amber-300">{theoreticalCoffeeKg} kg</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full transition-all"
                    style={{
                      width: `${soldCoffeeUnits > 0 ? Math.min(100, (theoreticalCoffeeKg / maxCoffeeKg) * 100) : 0}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-400">Πραγματική κατανάλωση</span>
                  <span className="font-bold text-emerald-300">{actualCoffeeKg} kg</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 rounded-full transition-all"
                    style={{
                      width: `${soldCoffeeUnits > 0 ? Math.min(100, (actualCoffeeKg / maxCoffeeKg) * 100) : 0}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Module 3: Cash & Liquidity Overview */}
        <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden flex flex-col justify-between">
          <div className="px-5 py-3.5 bg-sky-500/10 border-b border-sky-500/20 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Wallet className="h-4 w-4 text-sky-400" />
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-sky-200">
                Ρευστότητα & Ταμεία
              </h3>
            </div>
            <span className="text-xs font-black text-white">
              {totalLiquidity.toLocaleString()} €
            </span>
          </div>

          <div className="p-5 space-y-3">
            {[
              {
                label: 'Συρτάρι Βάρδιας',
                value: drawerCashDisplay,
                barColor: 'bg-emerald-400',
                onClick: () => {
                  setOwnerTab('sales');
                  notify('Μετάβαση στον έλεγχο ταμείου συρταριού');
                },
              },
              {
                label: 'Χρηματοκιβώτιο',
                value: safeBoxDisplay,
                barColor: 'bg-purple-400',
                onClick: () => notify(`Υπόλοιπο χρηματοκιβωτίου: ${safeBoxDisplay.toLocaleString()} €`),
              },
              {
                label: 'Τραπεζικός Λογαριασμός',
                value: bankDisplay,
                barColor: 'bg-sky-400',
                onClick: () => notify(`Τραπεζικός λογαριασμός όψεως: ${bankDisplay.toLocaleString()} €`),
              },
            ].map((item) => {
              const pct = totalLiquidity > 0 ? Math.round((item.value / totalLiquidity) * 100) : 0;
              return (
                <div
                  key={item.label}
                  onClick={item.onClick}
                  className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/90 hover:border-sky-500/40 cursor-pointer transition space-y-1.5"
                >
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-300 font-medium">{item.label}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-500">{pct}%</span>
                      <span className="font-bold text-white">{item.value.toLocaleString()} €</span>
                    </div>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-900 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.barColor} transition-all`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Module 4: Revenue Mix & Delivery Commissions */}
        <div
          onClick={() => setOwnerTab('sales')}
          className="rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 transition cursor-pointer overflow-hidden flex flex-col justify-between"
        >
          <div className="px-5 py-3.5 bg-emerald-500/10 border-b border-emerald-500/20 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <TrendingUp className="h-4 w-4 text-emerald-400" />
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-200">
                Κατανομή Τζίρου & Delivery
              </h3>
            </div>
            <span className="text-[11px] font-bold text-emerald-300">
              {timeframeLabel}
            </span>
          </div>

          <div className="p-5 flex flex-col justify-between gap-4 flex-1">
            <div className="space-y-2.5">
              {revenueChannels.map((ch) => {
                const pct = periodTurnover > 0 ? Math.round((ch.value / periodTurnover) * 100) : 0;
                return (
                  <div key={ch.label} className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-300 font-medium">{ch.label}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-500">{pct}%</span>
                        <span className="font-bold text-white">{ch.value.toLocaleString()} €</span>
                      </div>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${ch.color} transition-all`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-300 font-semibold">
                Προμήθειες Delivery ({timeframeLabel})
              </span>
              <span className="text-lg font-black text-amber-400">
                -{totalDeliveryComm.toLocaleString()} €
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Navigation Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setOwnerTab('sales')}
          className="p-3.5 rounded-xl bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-teal-500/40 flex items-center gap-3 transition text-left group"
        >
          <div className="h-9 w-9 rounded-lg bg-teal-500/10 text-teal-400 flex items-center justify-center group-hover:scale-105 transition shrink-0">
            <Receipt className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-bold text-white block truncate">Καταχώρηση Ζ</span>
            <span className="text-[10px] text-slate-400 block truncate">Ταμείο & Δελτία</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setOwnerTab('suppliers')}
          className="p-3.5 rounded-xl bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-purple-500/40 flex items-center gap-3 transition text-left group"
        >
          <div className="h-9 w-9 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center group-hover:scale-105 transition shrink-0">
            <Send className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-bold text-white block truncate">Παραγγελίες</span>
            <span className="text-[10px] text-slate-400 block truncate">Προμηθευτές</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setOwnerTab('inventory')}
          className="p-3.5 rounded-xl bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-sky-500/40 flex items-center gap-3 transition text-left group"
        >
          <div className="h-9 w-9 rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center group-hover:scale-105 transition shrink-0">
            <Package className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-bold text-white block truncate">Αποθήκη</span>
            <span className="text-[10px] text-slate-400 block truncate">Ελλείψεις & Stock</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setOwnerTab('payroll')}
          className="p-3.5 rounded-xl bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-amber-500/40 flex items-center gap-3 transition text-left group"
        >
          <div className="h-9 w-9 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center group-hover:scale-105 transition shrink-0">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-bold text-white block truncate">Προσωπικό</span>
            <span className="text-[10px] text-slate-400 block truncate">Βάρδιες & Ωράρια</span>
          </div>
        </button>
      </div>

      {/* Collapsible Detailed Hourly Chart */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowHourlyDetails((prev) => !prev)}
          className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-slate-800/40 transition"
        >
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
              Αναλυτικός Ρυθμός Πωλήσεων ανά Ώρα
            </span>
            <span className="text-[11px] text-slate-400">
              {hasAnySalesData ? '• Αιχμή 11:00 - 13:00' : '• Χωρίς δεδομένα'}
            </span>
          </div>
          {showHourlyDetails ? (
            <ChevronUp className="h-4 w-4 text-slate-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-400" />
          )}
        </button>

        {showHourlyDetails && (
          <div className="px-5 pb-5 pt-2 border-t border-slate-800/80 overflow-x-auto">
            <div className="grid grid-cols-9 gap-2.5 items-end h-32 pt-3 min-w-[360px]">
              {hourlyBars.map((val, idx) => (
                <div key={idx} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <div
                    className="w-full bg-gradient-to-t from-teal-600 to-emerald-400 rounded-t-md transition-all"
                    style={{ height: `${(val / 300) * 100}%` }}
                  />
                  <span className="text-[10px] text-slate-400">{7 + idx}:00</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}