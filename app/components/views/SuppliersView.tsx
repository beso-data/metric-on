// app/components/views/SuppliersView.tsx
'use client';

import React, { useState, useMemo } from 'react';
import { useMetric } from '@/app/context/MetricContext';
import {
  Truck, Plus, Trash2, Edit3, Send,
  Search, Sparkles,
  Copy, PackagePlus, Building2, X,
  RotateCcw, Clock, Layers, Package
} from 'lucide-react';

interface CatalogProduct {
  id: number;
  sku: string;
  name: string;
  packName: string;
  unitsPerPack: number;
  unit: 'kg' | 'lt' | 'τεμ' | 'πακ';
  packPriceNet: number;
  vatRate: 13 | 24;
  currentStock: number;
  minThreshold: number;
  parLevel: number;
}

interface EnrichedSupplier {
  id: number;
  name: string;
  category: 'Καφέδες & Ροφήματα' | 'Γαλακτοκομικά' | 'Συσκευασία & Αναλώσιμα' | 'Τρόφιμα & Snacks' | 'Ποτά & Αναψυκτικά';
  contactPerson: string;
  phoneViber: string;
  email: string;
  afm: string;
  iban: string;
  paymentTerms: 'Μετρητά' | 'Πίστωση 15 Ημέρες' | 'Πίστωση 30 Ημέρες' | 'Πίστωση 60 Ημέρες';
  deliveryDays: string;
  minOrderAmount: number;
  openBalance: number;
  catalog: CatalogProduct[];
}

interface PurchaseOrderRecord {
  id: string;
  date: string;
  supplierId: number;
  supplierName: string;
  itemsSummary: string;
  lineItems: { productId: number; name: string; packs: number; packName: string; packPriceNet: number; vatRate: number }[];
  totalNet: number;
  totalVat: number;
  totalGross: number;
  channel: 'Viber' | 'WhatsApp' | 'Email';
  status: 'Sent' | 'Received' | 'Cancelled';
}

export default function SuppliersView() {
  const { employerConfig, invoices, setInvoices, notify } = useMetric();

  const [suppliers, setSuppliers] = useState<EnrichedSupplier[]>([]);
  const [orderQuantities, setOrderQuantities] = useState<{ [productId: number]: number }>({});
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrderRecord[]>([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  const [showSupplierModal, setShowSupplierModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<EnrichedSupplier | null>(null);
  const [supName, setSupName] = useState('');
  const [supCategory, setSupCategory] = useState<EnrichedSupplier['category']>('Καφέδες & Ροφήματα');
  const [supContact, setSupContact] = useState('');
  const [supPhone, setSupPhone] = useState('');
  const [supEmail, setSupEmail] = useState('');
  const [supAfm, setSupAfm] = useState('');
  const [supIban, setSupIban] = useState('');
  const [supTerms, setSupTerms] = useState<EnrichedSupplier['paymentTerms']>('Μετρητά');
  const [supDeliveryDays, setSupDeliveryDays] = useState('');
  const [supMinOrder, setSupMinOrder] = useState<number>(0);
  const [supDraftCatalog, setSupDraftCatalog] = useState<CatalogProduct[]>([]);

  const [catalogModalSupplierId, setCatalogModalSupplierId] = useState<number | null>(null);
  const [editingCatalogProduct, setEditingCatalogProduct] = useState<CatalogProduct | null>(null);
  const [prodSku, setProdSku] = useState('');
  const [prodName, setProdName] = useState('');
  const [prodPackName, setProdPackName] = useState('');
  const [prodUnitsPerPack, setProdUnitsPerPack] = useState<number>(1);
  const [prodUnit, setProdUnit] = useState<CatalogProduct['unit']>('kg');
  const [prodPackPrice, setProdPackPrice] = useState<number>(0);
  const [prodVat, setProdVat] = useState<13 | 24>(24);
  const [prodStock, setProdStock] = useState<number>(0);
  const [prodMinThreshold, setProdMinThreshold] = useState<number>(0);
  const [prodParLevel, setProdParLevel] = useState<number>(0);

  const [activeOrderDispatch, setActiveOrderDispatch] = useState<{
    supplier: EnrichedSupplier;
    lines: { prod: CatalogProduct; packs: number; lineNet: number; lineVat: number; lineGross: number }[];
    totalNet: number;
    totalVat: number;
    totalGross: number;
    deliveryDate: string;
    notes: string;
    messageText: string;
  } | null>(null);

  const getSupplierCartSummary = (sup: EnrichedSupplier) => {
    const lines: { prod: CatalogProduct; packs: number; lineNet: number; lineVat: number; lineGross: number }[] = [];
    let totalNet = 0;
    let totalVat = 0;
    let totalGross = 0;
    let lowStockItemsCount = 0;

    sup.catalog.forEach((prod) => {
      if (prod.currentStock <= prod.minThreshold) {
        lowStockItemsCount++;
      }
      const packs = orderQuantities[prod.id] || 0;
      if (packs > 0) {
        const lineNet = +(packs * prod.packPriceNet).toFixed(2);
        const lineVat = +(lineNet * (prod.vatRate / 100)).toFixed(2);
        const lineGross = +(lineNet + lineVat).toFixed(2);
        lines.push({ prod, packs, lineNet, lineVat, lineGross });
        totalNet = +(totalNet + lineNet).toFixed(2);
        totalVat = +(totalVat + lineVat).toFixed(2);
        totalGross = +(totalGross + lineGross).toFixed(2);
      }
    });

    return { lines, totalNet, totalVat, totalGross, lowStockItemsCount };
  };

  const globalKpis = useMemo(() => {
    let activeCartsCount = 0;
    let totalDraftNet = 0;
    let totalDraftGross = 0;
    let totalOpenBalance = 0;
    let totalCatalogSkus = 0;

    suppliers.forEach((s) => {
      totalOpenBalance += s.openBalance;
      totalCatalogSkus += s.catalog.length;
      const summary = getSupplierCartSummary(s);
      if (summary.lines.length > 0) {
        activeCartsCount++;
        totalDraftNet += summary.totalNet;
        totalDraftGross += summary.totalGross;
      }
    });

    const pendingDeliveriesCount = purchaseOrders.filter((po) => po.status === 'Sent').length;

    return {
      activeCartsCount,
      totalDraftNet: +totalDraftNet.toFixed(2),
      totalDraftGross: +totalDraftGross.toFixed(2),
      totalOpenBalance: +totalOpenBalance.toFixed(2),
      totalCatalogSkus,
      pendingDeliveriesCount
    };
  }, [suppliers, orderQuantities, purchaseOrders]);

  const filteredSuppliers = useMemo(() => {
    return suppliers.filter((s) => {
      const matchesCat = categoryFilter === 'ALL' || s.category === categoryFilter;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        s.name.toLowerCase().includes(q) ||
        s.contactPerson.toLowerCase().includes(q) ||
        s.phoneViber.includes(q) ||
        s.catalog.some((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q));
      return matchesCat && matchesSearch;
    });
  }, [suppliers, categoryFilter, searchQuery]);

  const handleAdjustOrderQty = (productId: number, delta: number) => {
    setOrderQuantities((prev) => {
      const current = prev[productId] || 0;
      const next = Math.max(0, current + delta);
      return { ...prev, [productId]: next };
    });
  };

  const handleAutoFillLowStockForSupplier = (sup: EnrichedSupplier) => {
    let addedCount = 0;
    const updated = { ...orderQuantities };

    sup.catalog.forEach((prod) => {
      if (prod.currentStock <= prod.minThreshold) {
        const missingUnits = Math.max(1, prod.parLevel - prod.currentStock);
        const recommendedPacks = Math.max(1, Math.ceil(missingUnits / (prod.unitsPerPack || 1)));
        updated[prod.id] = recommendedPacks;
        addedCount++;
      }
    });

    setOrderQuantities(updated);
    if (addedCount > 0) {
      notify(`✨ Συμπληρώθηκαν αυτόματα ${addedCount} είδη σε έλλειψη για τον προμηθευτή "${sup.name}"!`);
    } else {
      notify(`ℹ Όλα τα είδη του "${sup.name}" είναι πάνω από το όριο ασφαλείας.`);
    }
  };

  const handleAutoFillAllSuppliers = () => {
    const updated = { ...orderQuantities };
    let totalFilled = 0;
    suppliers.forEach((sup) => {
      sup.catalog.forEach((prod) => {
        if (prod.currentStock <= prod.minThreshold) {
          const missingUnits = Math.max(1, prod.parLevel - prod.currentStock);
          updated[prod.id] = Math.max(1, Math.ceil(missingUnits / (prod.unitsPerPack || 1)));
          totalFilled++;
        }
      });
    });
    setOrderQuantities(updated);
    notify(`✨ Συμπληρώθηκαν αυτόματα ${totalFilled} κωδικοί σε έλλειψη.`);
  };

  const handleClearSupplierCart = (sup: EnrichedSupplier) => {
    const updated = { ...orderQuantities };
    sup.catalog.forEach((p) => {
      delete updated[p.id];
    });
    setOrderQuantities(updated);
    notify(`🧹 Καθαρίστηκε το καλάθι του προμηθευτή "${sup.name}".`);
  };

  const handlePrepareOrderDispatch = (sup: EnrichedSupplier) => {
    const summary = getSupplierCartSummary(sup);
    if (summary.lines.length === 0) {
      notify('⚠️ Επιλέξτε τουλάχιστον 1 προϊόν (+) από τον κατάλογο του προμηθευτή για να στείλετε παραγγελία!');
      return;
    }

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const defaultDeliveryDate = tomorrow.toISOString().split('T')[0];

    const linesFormatted = summary.lines
      .map(
        (l, idx) =>
          `${idx + 1}. ${l.packs}x ${l.prod.packName} — ${l.prod.name} (${l.prod.packPriceNet.toFixed(2)}€ + ΦΠΑ ${l.prod.vatRate}%) = ${l.lineNet.toFixed(2)}€`
      )
      .join('\n');

    const msg = [
      `📦 ΝΕΑ ΠΑΡΑΓΓΕΛΙΑ ΤΡΟΦΟΔΟΣΙΑΣ`,
      `Κατάστημα: ${employerConfig?.storeName || ''}`,
      `Επωνυμία: ${employerConfig?.legalTitle || ''} (ΑΦΜ: ${employerConfig?.afm || ''})`,
      `Προς: ${sup.name} (Υπεύθ.: ${sup.contactPerson})`,
      `Επιθυμητή Παράδοση: ${defaultDeliveryDate.split('-').reverse().join('/')}`,
      `----------------------------------------`,
      linesFormatted,
      `----------------------------------------`,
      `• Καθαρή Αξία: ${summary.totalNet.toFixed(2)} €`,
      `• ΦΠΑ: ${summary.totalVat.toFixed(2)} €`,
      `• ΤΕΛΙΚΟ ΣΥΝΟΛΟ (Με ΦΠΑ): ${summary.totalGross.toFixed(2)} €`,
      `• Τρόπος Εξόφλησης: ${sup.paymentTerms}`,
      `• Διεύθυνση: ${employerConfig?.addressStreet || ''}`
    ].join('\n');

    setActiveOrderDispatch({
      supplier: sup,
      lines: summary.lines,
      totalNet: summary.totalNet,
      totalVat: summary.totalVat,
      totalGross: summary.totalGross,
      deliveryDate: defaultDeliveryDate,
      notes: '',
      messageText: msg
    });
  };

  const handleExecuteOrderSend = (channel: 'Viber' | 'WhatsApp' | 'Email') => {
    if (!activeOrderDispatch) return;
    const { supplier, lines, totalNet, totalVat, totalGross, messageText } = activeOrderDispatch;

    const encodedText = encodeURIComponent(messageText);
    const cleanPhone = supplier.phoneViber.replace(/[^0-9]/g, '');

    if (channel === 'Viber') {
      window.open(`viber://forward?text=${encodedText}`, '_blank');
    } else if (channel === 'WhatsApp') {
      window.open(`https://wa.me/${cleanPhone}?text=${encodedText}`, '_blank');
    } else if (channel === 'Email') {
      const subject = encodeURIComponent(`Νέα Παραγγελία - ${employerConfig?.storeName || ''}`);
      window.open(`mailto:${supplier.email}?subject=${subject}&body=${encodedText}`, '_blank');
    }

    const newPo: PurchaseOrderRecord = {
      id: `PO-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toLocaleString('el-GR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
      supplierId: supplier.id,
      supplierName: supplier.name,
      itemsSummary: lines.map((l) => `${l.packs}x ${l.prod.name}`).join(', '),
      lineItems: lines.map((l) => ({
        productId: l.prod.id,
        name: l.prod.name,
        packs: l.packs,
        packName: l.prod.packName,
        packPriceNet: l.prod.packPriceNet,
        vatRate: l.prod.vatRate
      })),
      totalNet,
      totalVat,
      totalGross,
      channel,
      status: 'Sent'
    };

    setPurchaseOrders([newPo, ...purchaseOrders]);
    handleClearSupplierCart(supplier);
    setActiveOrderDispatch(null);
    notify(`🚀 Η παραγγελία ${newPo.id} στάλθηκε μέσω ${channel} στον "${supplier.name}"!`);
  };

  const handleReceivePurchaseOrder = (po: PurchaseOrderRecord) => {
    if (po.status === 'Received') return;

    setSuppliers((prev) =>
      prev.map((sup) => {
        if (sup.id !== po.supplierId) return sup;
        const updatedCatalog = sup.catalog.map((prod) => {
          const foundLine = po.lineItems.find((li) => li.productId === prod.id);
          if (foundLine) {
            const addedUnits = +(foundLine.packs * prod.unitsPerPack).toFixed(2);
            return { ...prod, currentStock: +(prod.currentStock + addedUnits).toFixed(2) };
          }
          return prod;
        });
        return {
          ...sup,
          openBalance: sup.paymentTerms === 'Μετρητά' ? sup.openBalance : +(sup.openBalance + po.totalGross).toFixed(2),
          catalog: updatedCatalog
        };
      })
    );

    setPurchaseOrders((prev) =>
      prev.map((item) => (item.id === po.id ? { ...item, status: 'Received' } : item))
    );

    if (setInvoices) {
      const newInvoice = {
        id: `ΤΔΑ-${po.id.replace('PO-', '')}`,
        supplier: po.supplierName,
        date: new Date().toLocaleDateString('el-GR'),
        dueDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
        amount: po.totalGross,
        vat: po.totalVat,
        status: 'Pending' as const,
        paymentMethod: 'Τράπεζα'
      };
      setInvoices([newInvoice, ...(invoices || [])]);
    }

    notify(`🚚 Η παραγγελία ${po.id} παραλήφθηκε!`);
  };

  const handleReorderFromHistory = (po: PurchaseOrderRecord) => {
    const updated = { ...orderQuantities };
    po.lineItems.forEach((li) => {
      updated[li.productId] = li.packs;
    });
    setOrderQuantities(updated);
    notify(`🔄 Φορτώθηκαν ξανά στο καλάθι οι ποσότητες της παραγγελίας ${po.id}!`);
  };

  const handleOpenNewSupplierModal = () => {
    setEditingSupplier(null);
    setSupName('');
    setSupCategory('Καφέδες & Ροφήματα');
    setSupContact('');
    setSupPhone('');
    setSupEmail('');
    setSupAfm('');
    setSupIban('');
    setSupTerms('Μετρητά');
    setSupDeliveryDays('');
    setSupMinOrder(0);
    setSupDraftCatalog([]);
    setShowSupplierModal(true);
  };

  const handleOpenEditSupplierModal = (sup: EnrichedSupplier) => {
    setEditingSupplier(sup);
    setSupName(sup.name);
    setSupCategory(sup.category);
    setSupContact(sup.contactPerson);
    setSupPhone(sup.phoneViber);
    setSupEmail(sup.email);
    setSupAfm(sup.afm);
    setSupIban(sup.iban);
    setSupTerms(sup.paymentTerms);
    setSupDeliveryDays(sup.deliveryDays);
    setSupMinOrder(sup.minOrderAmount);
    setSupDraftCatalog(sup.catalog.map((p) => ({ ...p })));
    setShowSupplierModal(true);
  };

  const handleAddDraftProductRow = () => {
    setSupDraftCatalog((prev) => [
      ...prev,
      {
        id: Date.now() + Math.floor(Math.random() * 1000),
        sku: '',
        name: '',
        packName: '',
        unitsPerPack: 1,
        unit: 'kg',
        packPriceNet: 0,
        vatRate: 24,
        currentStock: 0,
        minThreshold: 0,
        parLevel: 0
      }
    ]);
  };

  const handleUpdateDraftProductRow = (id: number, field: keyof CatalogProduct, value: any) => {
    setSupDraftCatalog((prev) =>
      prev.map((prod) => (prod.id === id ? { ...prod, [field]: value } : prod))
    );
  };

  const handleRemoveDraftProductRow = (id: number) => {
    setSupDraftCatalog((prev) => prev.filter((prod) => prod.id !== id));
  };

  const handleSaveSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supName.trim()) {
      notify('⚠️ Συμπληρώστε την επωνυμία του προμηθευτή.');
      return;
    }

    const validCatalog = supDraftCatalog
      .filter((p) => p.name.trim() !== '')
      .map((p) => ({
        ...p,
        name: p.name.trim(),
        sku: p.sku.trim(),
        packName: p.packName.trim(),
        packPriceNet: Math.max(0, Number(p.packPriceNet) || 0),
        unitsPerPack: Math.max(0.01, Number(p.unitsPerPack) || 1),
        currentStock: Math.max(0, Number(p.currentStock) || 0),
        minThreshold: Math.max(0, Number(p.minThreshold) || 0),
        parLevel: Math.max(0, Number(p.parLevel) || 0)
      }));

    if (editingSupplier) {
      setSuppliers((prev) =>
        prev.map((s) =>
          s.id === editingSupplier.id
            ? {
                ...s,
                name: supName.trim(),
                category: supCategory,
                contactPerson: supContact.trim(),
                phoneViber: supPhone.trim(),
                email: supEmail.trim(),
                afm: supAfm.trim(),
                iban: supIban.trim(),
                paymentTerms: supTerms,
                deliveryDays: supDeliveryDays,
                minOrderAmount: Number(supMinOrder) || 0,
                catalog: validCatalog
              }
            : s
        )
      );
      notify(`✔ Ο προμηθευτής "${supName}" ενημερώθηκε!`);
    } else {
      const newSup: EnrichedSupplier = {
        id: Date.now(),
        name: supName.trim(),
        category: supCategory,
        contactPerson: supContact.trim(),
        phoneViber: supPhone.trim(),
        email: supEmail.trim(),
        afm: supAfm.trim(),
        iban: supIban.trim(),
        paymentTerms: supTerms,
        deliveryDays: supDeliveryDays,
        minOrderAmount: Number(supMinOrder) || 0,
        openBalance: 0,
        catalog: validCatalog
      };
      setSuppliers([newSup, ...suppliers]);
      notify(`✔ Ο νέος προμηθευτής "${newSup.name}" καταχωρήθηκε!`);
    }
    setShowSupplierModal(false);
  };

  const handleDeleteSupplier = (id: number, name: string) => {
    setSuppliers((prev) => prev.filter((s) => s.id !== id));
    notify(`🗑️ Ο προμηθευτής "${name}" διαγράφηκε.`);
  };

  const handleOpenAddCatalogProduct = (supplierId: number) => {
    setCatalogModalSupplierId(supplierId);
    setEditingCatalogProduct(null);
    setProdSku('');
    setProdName('');
    setProdPackName('');
    setProdUnitsPerPack(1);
    setProdUnit('kg');
    setProdPackPrice(0);
    setProdVat(24);
    setProdStock(0);
    setProdMinThreshold(0);
    setProdParLevel(0);
  };

  const handleOpenEditCatalogProduct = (supplierId: number, prod: CatalogProduct) => {
    setCatalogModalSupplierId(supplierId);
    setEditingCatalogProduct(prod);
    setProdSku(prod.sku);
    setProdName(prod.name);
    setProdPackName(prod.packName);
    setProdUnitsPerPack(prod.unitsPerPack);
    setProdUnit(prod.unit);
    setProdPackPrice(prod.packPriceNet);
    setProdVat(prod.vatRate);
    setProdStock(prod.currentStock);
    setProdMinThreshold(prod.minThreshold);
    setProdParLevel(prod.parLevel);
  };

  const handleSaveCatalogProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catalogModalSupplierId || !prodName.trim()) return;

    const payload: CatalogProduct = {
      id: editingCatalogProduct ? editingCatalogProduct.id : Date.now(),
      sku: prodSku.trim(),
      name: prodName.trim(),
      packName: prodPackName.trim(),
      unitsPerPack: Math.max(0.01, Number(prodUnitsPerPack)),
      unit: prodUnit,
      packPriceNet: Math.max(0, Number(prodPackPrice)),
      vatRate: prodVat,
      currentStock: Number(prodStock),
      minThreshold: Number(prodMinThreshold),
      parLevel: Number(prodParLevel)
    };

    setSuppliers((prev) =>
      prev.map((sup) => {
        if (sup.id !== catalogModalSupplierId) return sup;
        const exists = sup.catalog.some((c) => c.id === payload.id);
        return {
          ...sup,
          catalog: exists
            ? sup.catalog.map((c) => (c.id === payload.id ? payload : c))
            : [...sup.catalog, payload]
        };
      })
    );

    setCatalogModalSupplierId(null);
    setEditingCatalogProduct(null);
    notify(`✔ Το είδος "${payload.name}" αποθηκεύτηκε στον τιμοκατάλογο!`);
  };

  const handleDeleteCatalogProduct = (supplierId: number, prodId: number, prodNameStr: string) => {
    setSuppliers((prev) =>
      prev.map((sup) =>
        sup.id === supplierId
          ? { ...sup, catalog: sup.catalog.filter((c) => c.id !== prodId) }
          : sup
      )
    );
    notify(`🗑️ Το είδος "${prodNameStr}" αφαιρέθηκε από τον τιμοκατάλογο.`);
  };

  return (
    <div className="space-y-6 text-slate-100">

      {/* Top Header & Global Order Controls */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-5 shadow-lg">
        <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2.5">
              <Truck className="h-6 w-6 text-emerald-400" />
              <h2 className="text-xl font-extrabold text-white">
                Προμηθευτές, Τιμοκατάλογοι B2B & Κέντρο Παραγγελιών Viber
              </h2>
              {globalKpis.activeCartsCount > 0 && (
                <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  {globalKpis.activeCartsCount} Ενεργά Καλάθια ({globalKpis.totalDraftGross.toFixed(2)} €)
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Διαχειριστείτε τους προμηθευτές σας, τους τιμοκαταλόγους τους και τις παραγγελίες σας από το 0.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleAutoFillAllSuppliers}
              className="px-3.5 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 font-extrabold text-xs flex items-center gap-1.5 transition"
            >
              <Sparkles className="h-4 w-4 text-purple-400" />
              <span>1-Κλικ Γέμισμα Όλων των Ελλείψεων</span>
            </button>

            <button
              onClick={handleOpenNewSupplierModal}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-500/10 transition"
            >
              <Plus className="h-4 w-4" />
              <span>+ Νέος Προμηθευτής & Προϊόντα</span>
            </button>
          </div>
        </div>

        {/* 4 Primary Supplier & Ordering KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-xs text-slate-400 block">Συνεργαζόμενοι Προμηθευτές</span>
            <p className="text-2xl font-black text-white">{suppliers.length} Εταιρείες</p>
            <span className="text-[10px] text-emerald-400 block">
              {globalKpis.totalCatalogSkus} κωδικοί τιμοκαταλόγου
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-xs text-slate-400 block">Τρέχον Καλάθι Προς Αποστολή</span>
            <p className="text-2xl font-black text-purple-400">{globalKpis.totalDraftNet.toFixed(2)} €</p>
            <span className="text-[10px] text-slate-500 block">
              Με ΦΠΑ: {globalKpis.totalDraftGross.toFixed(2)} € ({globalKpis.activeCartsCount} προμηθευτές)
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-xs text-slate-400 block">Αναμενόμενες Παραλαβές (Σε εξέλιξη)</span>
            <p className="text-2xl font-black text-blue-400">{globalKpis.pendingDeliveriesCount} Παραγγελίες</p>
            <span className="text-[10px] text-slate-500 block">
              Παραλαβή & αυτόματη ενημέρωση στοκ
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-xs text-slate-400 block">Ανοιχτό Υπόλοιπο Πιστώσεων</span>
            <p className="text-2xl font-black text-amber-400">{globalKpis.totalOpenBalance.toFixed(2)} €</p>
            <span className="text-[10px] text-slate-500 block">
              Οφειλές σε προμηθευτές με πίστωση
            </span>
          </div>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
          <div className="md:col-span-5 relative">
            <Search className="h-4 w-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Αναζήτηση προμηθευτή, υπευθύνου, τηλεφώνου ή προϊόντος..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="md:col-span-7 flex flex-wrap gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
            {['ALL', 'Καφέδες & Ροφήματα', 'Γαλακτοκομικά', 'Συσκευασία & Αναλώσιμα'].map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg font-bold text-[11px] transition ${
                  categoryFilter === cat
                    ? 'bg-emerald-500 text-slate-950 shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {cat === 'ALL' ? `Όλοι (${suppliers.length})` : cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Suppliers Cards */}
      {filteredSuppliers.length === 0 ? (
        <div className="p-10 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-3">
          <p className="text-sm font-bold text-white">Δεν υπάρχουν καταχωρημένοι προμηθευτές ακόμα.</p>
          <p className="text-xs text-slate-400">
            Πατήστε «+ Νέος Προμηθευτής & Προϊόντα» για να προσθέσετε τους δικούς σας προμηθευτές από το 0.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {filteredSuppliers.map((sup) => {
            const cart = getSupplierCartSummary(sup);
            const moqProgress =
              sup.minOrderAmount > 0
                ? Math.min(100, Math.round((cart.totalNet / sup.minOrderAmount) * 100))
                : 100;
            const isMoqReached = cart.totalNet >= sup.minOrderAmount;

            return (
              <div
                key={sup.id}
                className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-5 flex flex-col justify-between shadow-lg hover:border-slate-700 transition"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-black text-white">{sup.name}</h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold border ${
                            sup.paymentTerms === 'Μετρητά'
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                              : 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                          }`}
                        >
                          {sup.paymentTerms}
                        </span>
                        {cart.lowStockItemsCount > 0 && (
                          <span className="px-2 py-0.5 rounded-lg text-[10px] font-extrabold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            {cart.lowStockItemsCount} Ελλείψεις
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        Υπεύθυνος: <span className="text-slate-200 font-bold">{sup.contactPerson || '—'}</span>
                        {sup.phoneViber && (
                          <>
                            {' '}• Τηλ/Viber:{' '}
                            <span className="text-emerald-400 font-mono font-bold">+{sup.phoneViber}</span>
                          </>
                        )}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleAutoFillLowStockForSupplier(sup)}
                        className="px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[11px] font-extrabold flex items-center gap-1 transition"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Γέμισμα Ελλείψεων</span>
                      </button>
                      <button
                        onClick={() => handleOpenEditSupplierModal(sup)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 text-[11px] font-bold flex items-center gap-1 transition"
                      >
                        <Edit3 className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Επεξεργασία / Προϊόντα</span>
                      </button>
                      <button
                        onClick={() => handleDeleteSupplier(sup.id, sup.name)}
                        className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/25 transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] bg-slate-950 p-3 rounded-xl border border-slate-800/80">
                    <div>
                      <span className="text-slate-500 block text-[10px]">Ημέρες Παράδοσης:</span>
                      <span className="text-slate-200 font-bold">{sup.deliveryDays || '—'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">ΑΦΜ & IBAN:</span>
                      <span className="text-slate-300 font-mono">
                        {sup.afm || '—'} {sup.iban ? `• ${sup.iban.slice(0, 8)}...` : ''}
                      </span>
                    </div>
                    <div className="col-span-2 sm:col-span-1 sm:text-right">
                      <span className="text-slate-500 block text-[10px]">Ανοιχτό Υπόλοιπο:</span>
                      <span className={`font-mono font-extrabold ${sup.openBalance > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {sup.openBalance.toFixed(2)} €
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-slate-300 flex items-center gap-1.5">
                        <Layers className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Τιμοκατάλογος ({sup.catalog.length} είδη)</span>
                      </span>
                      <button
                        onClick={() => handleOpenAddCatalogProduct(sup.id)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[11px] font-extrabold flex items-center gap-1 transition"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>+ Προσθήκη Είδους</span>
                      </button>
                    </div>

                    <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
                      {sup.catalog.length === 0 ? (
                        <div className="p-6 text-center space-y-2">
                          <p className="text-xs text-slate-400">Δεν έχουν καταχωρηθεί προϊόντα σε αυτόν τον προμηθευτή.</p>
                          <button
                            onClick={() => handleOpenAddCatalogProduct(sup.id)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-extrabold text-xs inline-flex items-center gap-1"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Προσθήκη Πρώτου Προϊόντος</span>
                          </button>
                        </div>
                      ) : (
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-900/90 text-slate-400 border-b border-slate-800 text-[10px]">
                            <tr>
                              <th className="p-2.5">Είδος / Συσκευασία</th>
                              <th className="p-2.5 text-center">Στοκ</th>
                              <th className="p-2.5 text-right">Τιμή Συσκ.</th>
                              <th className="p-2.5 text-center">Ποσότητα</th>
                              <th className="p-2.5 text-right">Σύνολο</th>
                              <th className="p-2.5 text-right"></th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/60">
                            {sup.catalog.map((prod) => {
                              const qty = orderQuantities[prod.id] || 0;
                              const isLow = prod.currentStock <= prod.minThreshold;
                              const lineNet = +(qty * prod.packPriceNet).toFixed(2);

                              return (
                                <tr
                                  key={prod.id}
                                  className={`transition ${
                                    qty > 0
                                      ? 'bg-purple-500/10'
                                      : isLow
                                        ? 'bg-amber-500/5'
                                        : 'hover:bg-slate-900/40'
                                  }`}
                                >
                                  <td className="p-2.5">
                                    <div className="flex items-center gap-1.5">
                                      <span className="font-bold text-white">{prod.name}</span>
                                      {isLow && (
                                        <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                          Έλλειψη
                                        </span>
                                      )}
                                    </div>
                                    <span className="text-[10px] text-slate-400 block">
                                      {prod.packName} • ΦΠΑ {prod.vatRate}% {prod.sku ? `(${prod.sku})` : ''}
                                    </span>
                                  </td>

                                  <td className="p-2.5 text-center font-mono">
                                    <span className={`font-bold ${isLow ? 'text-amber-400' : 'text-slate-300'}`}>
                                      {prod.currentStock} {prod.unit}
                                    </span>
                                    <span className="text-[9px] text-slate-500 block">Όριο: {prod.minThreshold}</span>
                                  </td>

                                  <td className="p-2.5 text-right font-mono">
                                    <span className="text-white font-bold">{prod.packPriceNet.toFixed(2)} €</span>
                                  </td>

                                  <td className="p-2.5 text-center">
                                    <div className="inline-flex items-center gap-1 bg-slate-900 px-1.5 py-1 rounded-lg border border-slate-800">
                                      <button
                                        type="button"
                                        onClick={() => handleAdjustOrderQty(prod.id, -1)}
                                        className="h-5 w-5 rounded bg-slate-950 hover:bg-slate-800 text-slate-300 font-mono font-bold flex items-center justify-center"
                                      >
                                        -
                                      </button>
                                      <input
                                        type="number"
                                        min="0"
                                        value={qty}
                                        onChange={(e) =>
                                          setOrderQuantities({
                                            ...orderQuantities,
                                            [prod.id]: Math.max(0, parseInt(e.target.value) || 0)
                                          })
                                        }
                                        className={`w-10 bg-transparent text-center font-mono font-black focus:outline-none ${
                                          qty > 0 ? 'text-purple-300' : 'text-slate-500'
                                        }`}
                                      />
                                      <button
                                        type="button"
                                        onClick={() => handleAdjustOrderQty(prod.id, 1)}
                                        className="h-5 w-5 rounded bg-purple-600/30 hover:bg-purple-600 text-purple-200 font-mono font-bold flex items-center justify-center transition"
                                      >
                                        +
                                      </button>
                                    </div>
                                  </td>

                                  <td className="p-2.5 text-right font-mono font-bold">
                                    <span className={qty > 0 ? 'text-emerald-400' : 'text-slate-600'}>
                                      {lineNet.toFixed(2)} €
                                    </span>
                                  </td>

                                  <td className="p-2.5 text-right whitespace-nowrap">
                                    <button
                                      onClick={() => handleOpenEditCatalogProduct(sup.id, prod)}
                                      className="p-1 text-slate-400 hover:text-white"
                                    >
                                      <Edit3 className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteCatalogProduct(sup.id, prod.id, prod.name)}
                                      className="p-1 text-red-400/80 hover:text-red-400 ml-1"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="space-y-1 flex-1 min-w-[180px]">
                      <div className="flex justify-between text-[10px]">
                        <span className="text-slate-400">
                          Ελάχιστη Παραγγελία (MOQ: {sup.minOrderAmount.toFixed(2)} €)
                        </span>
                        <span className={isMoqReached ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
                          {isMoqReached ? '✔ Καλύφθηκε' : `Υπολείπονται ${(sup.minOrderAmount - cart.totalNet).toFixed(2)} €`}
                        </span>
                      </div>
                      <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-800">
                        <div
                          className={`h-full transition-all ${isMoqReached ? 'bg-emerald-500' : 'bg-amber-500'}`}
                          style={{ width: `${moqProgress}%` }}
                        />
                      </div>
                    </div>

                    <div className="text-right font-mono pl-3">
                      <span className="text-[10px] text-slate-400 block">
                        Καθαρά: {cart.totalNet.toFixed(2)} € + ΦΠΑ: {cart.totalVat.toFixed(2)} €
                      </span>
                      <span className="text-base font-black text-emerald-400">
                        Σύνολο: {cart.totalGross.toFixed(2)} €
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => handlePrepareOrderDispatch(sup)}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-purple-600/20 transition"
                    >
                      <Send className="h-4 w-4" />
                      <span>
                        Αποστολή Παραγγελίας Viber / WhatsApp ({cart.lines.length} είδη)
                      </span>
                    </button>

                    {cart.lines.length > 0 && (
                      <button
                        onClick={() => handleClearSupplierCart(sup)}
                        className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-slate-700 transition"
                      >
                        Καθαρισμός
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Section 2: Purchase Orders History */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <Clock className="h-4 w-4 text-emerald-400" />
              <span>Ιστορικό & Ενεργές Παραγγελίες Προμηθευτών (Purchase Orders)</span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Παραλαβή εμπορευμάτων με ενημέρωση στοκ και τιμολογίων.
            </p>
          </div>
          <span className="text-xs text-slate-400 font-mono">{purchaseOrders.length} Παραγγελίες</span>
        </div>

        <div className="bg-slate-950 rounded-2xl border border-slate-800 overflow-x-auto text-xs">
          <table className="w-full text-left">
            <thead className="bg-slate-900 text-slate-400 border-b border-slate-800 text-[11px]">
              <tr>
                <th className="p-3.5">Κωδικός PO</th>
                <th className="p-3.5">Ημερομηνία</th>
                <th className="p-3.5">Προμηθευτής</th>
                <th className="p-3.5">Περιγραφή Ειδών</th>
                <th className="p-3.5 text-right">Καθαρή Αξία</th>
                <th className="p-3.5 text-right">Σύνολο (Με ΦΠΑ)</th>
                <th className="p-3.5 text-center">Κατάσταση</th>
                <th className="p-3.5 text-right">Έλεγχος & Παραλαβή</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {purchaseOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-slate-500">
                    Δεν υπάρχουν καταχωρημένες παραγγελίες σε αυτόν τον λογαριασμό.
                  </td>
                </tr>
              ) : (
                purchaseOrders.map((po) => (
                  <tr key={po.id} className="hover:bg-slate-900/40 transition">
                    <td className="p-3.5 font-mono font-bold text-purple-400">{po.id}</td>
                    <td className="p-3.5 text-slate-400 font-mono">{po.date}</td>
                    <td className="p-3.5 font-bold text-white">{po.supplierName}</td>
                    <td className="p-3.5 text-slate-300 max-w-xs truncate" title={po.itemsSummary}>
                      {po.itemsSummary}
                    </td>
                    <td className="p-3.5 font-mono text-right text-slate-300">{po.totalNet.toFixed(2)} €</td>
                    <td className="p-3.5 font-mono font-bold text-right text-emerald-400">{po.totalGross.toFixed(2)} €</td>
                    <td className="p-3.5 text-center">
                      {po.status === 'Sent' ? (
                        <span className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                          Σε Αναμονή Παράδοσης ({po.channel})
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          ✔ Παραλήφθηκε & Τιμολογήθηκε
                        </span>
                      )}
                    </td>
                    <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                      {po.status === 'Sent' && (
                        <button
                          onClick={() => handleReceivePurchaseOrder(po)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-[11px] inline-flex items-center gap-1 shadow transition"
                        >
                          <PackagePlus className="h-3.5 w-3.5" />
                          <span>Παραλαβή (+Στοκ & Τιμολόγιο)</span>
                        </button>
                      )}
                      <button
                        onClick={() => handleReorderFromHistory(po)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[11px] inline-flex items-center gap-1 border border-slate-700 transition"
                      >
                        <RotateCcw className="h-3.5 w-3.5 text-blue-400" />
                        <span>Επανάληψη</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal 1: Προεπισκόπηση & Αποστολή Παραγγελίας */}
      {activeOrderDispatch && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-xl space-y-4 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Send className="h-5 w-5 text-purple-400" />
                  <span>Επιβεβαίωση & Αποστολή Παραγγελίας: {activeOrderDispatch.supplier.name}</span>
                </h3>
                <p className="text-[11px] text-slate-400">
                  Παραλήπτης: {activeOrderDispatch.supplier.contactPerson} (+{activeOrderDispatch.supplier.phoneViber})
                </p>
              </div>
              <button
                onClick={() => setActiveOrderDispatch(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <label className="text-slate-400 font-bold block">
                Έτοιμο Μήνυμα Παραγγελίας:
              </label>
              <textarea
                rows={11}
                value={activeOrderDispatch.messageText}
                onChange={(e) =>
                  setActiveOrderDispatch({ ...activeOrderDispatch, messageText: e.target.value })
                }
                className="w-full p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 font-mono text-xs focus:border-purple-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(activeOrderDispatch.messageText);
                  notify('📋 Η παραγγελία αντιγράφηκε στο πρόχειρο!');
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>Αντιγραφή</span>
              </button>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleExecuteOrderSend('Email')}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-blue-300 border border-blue-500/30 text-xs font-extrabold"
                >
                  Email
                </button>
                <button
                  onClick={() => handleExecuteOrderSend('WhatsApp')}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold"
                >
                  WhatsApp
                </button>
                <button
                  onClick={() => handleExecuteOrderSend('Viber')}
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-extrabold shadow-lg shadow-purple-600/20"
                >
                  Αποστολή με Viber
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Προσθήκη / Επεξεργασία Προμηθευτή */}
      {showSupplierModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveSupplier}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-4xl space-y-5 shadow-2xl my-8 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 sticky top-0 bg-slate-900 z-10">
              <div>
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-emerald-400" />
                  <span>
                    {editingSupplier
                      ? `Επεξεργασία Προμηθευτή & Προϊόντων: ${editingSupplier.name}`
                      : 'Καταχώρηση Νέου Προμηθευτή & Τιμοκαταλόγου Προϊόντων'}
                  </span>
                </h3>
              </div>
              <button type="button" onClick={() => setShowSupplierModal(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-950/70 p-4 rounded-xl border border-slate-800">
              <div>
                <label className="text-slate-400 block mb-1 font-bold">Επωνυμία Προμηθευτή *</label>
                <input
                  type="text"
                  required
                  value={supName}
                  onChange={(e) => setSupName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white font-bold"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-bold">Κατηγορία:</label>
                <select
                  value={supCategory}
                  onChange={(e) => setSupCategory(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white"
                >
                  <option value="Καφέδες & Ροφήματα">Καφέδες & Ροφήματα</option>
                  <option value="Γαλακτοκομικά">Γαλακτοκομικά</option>
                  <option value="Συσκευασία & Αναλώσιμα">Συσκευασία & Αναλώσιμα</option>
                  <option value="Τρόφιμα & Snacks">Τρόφιμα & Snacks</option>
                  <option value="Ποτά & Αναψυκτικά">Ποτά & Αναψυκτικά</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Υπεύθυνος Επικοινωνίας:</label>
                <input
                  type="text"
                  value={supContact}
                  onChange={(e) => setSupContact(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-bold">Τηλέφωνο Viber / WhatsApp:</label>
                <input
                  type="text"
                  value={supPhone}
                  onChange={(e) => setSupPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-emerald-400 font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Email Παραγγελιών:</label>
                <input
                  type="email"
                  value={supEmail}
                  onChange={(e) => setSupEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">ΑΦΜ Προμηθευτή:</label>
                <input
                  type="text"
                  value={supAfm}
                  onChange={(e) => setSupAfm(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Όροι Πληρωμής:</label>
                <select
                  value={supTerms}
                  onChange={(e) => setSupTerms(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white font-bold"
                >
                  <option value="Μετρητά">Μετρητά</option>
                  <option value="Πίστωση 15 Ημέρες">Πίστωση 15 Ημέρες</option>
                  <option value="Πίστωση 30 Ημέρες">Πίστωση 30 Ημέρες</option>
                  <option value="Πίστωση 60 Ημέρες">Πίστωση 60 Ημέρες</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Ελάχιστη Παραγγελία MOQ (€):</label>
                <input
                  type="number"
                  value={supMinOrder}
                  onChange={(e) => setSupMinOrder(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Ημέρες Διανομής:</label>
                <input
                  type="text"
                  value={supDeliveryDays}
                  onChange={(e) => setSupDeliveryDays(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="text-slate-400 block mb-1">IBAN Τραπεζικού Λογαριασμού:</label>
                <input
                  type="text"
                  value={supIban}
                  onChange={(e) => setSupIban(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white font-mono"
                />
              </div>
            </div>

            <div className="space-y-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <h4 className="text-xs font-extrabold text-white flex items-center gap-1.5">
                    <Package className="h-4 w-4 text-emerald-400" />
                    <span>Προϊόντα & Τιμοκατάλογος Προμηθευτή ({supDraftCatalog.length} είδη)</span>
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={handleAddDraftProductRow}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 font-extrabold text-xs flex items-center gap-1.5 transition"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>+ Προσθήκη Γραμμής Προϊόντος</span>
                </button>
              </div>

              {supDraftCatalog.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  Δεν υπάρχουν προϊόντα στη λίστα. Πατήστε «+ Προσθήκη Γραμμής Προϊόντος».
                </div>
              ) : (
                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  {supDraftCatalog.map((item, index) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end bg-slate-900 p-3 rounded-xl border border-slate-800 text-xs"
                    >
                      <div className="sm:col-span-2">
                        <label className="text-[10px] text-slate-400 block mb-0.5">Κωδικός SKU</label>
                        <input
                          type="text"
                          value={item.sku}
                          onChange={(e) => handleUpdateDraftProductRow(item.id, 'sku', e.target.value)}
                          className="w-full px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 font-mono text-[11px]"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className="text-[10px] text-slate-400 block mb-0.5 font-bold">
                          {index + 1}. Ονομασία Προϊόντος *
                        </label>
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) => handleUpdateDraftProductRow(item.id, 'name', e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white font-bold"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-[10px] text-slate-400 block mb-0.5">Συσκευασία</label>
                        <input
                          type="text"
                          value={item.packName}
                          onChange={(e) => handleUpdateDraftProductRow(item.id, 'packName', e.target.value)}
                          className="w-full px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-200"
                        />
                      </div>

                      <div className="sm:col-span-1">
                        <label className="text-[10px] text-emerald-400 block mb-0.5 font-bold">Τιμή (€)</label>
                        <input
                          type="number"
                          step="0.01"
                          value={item.packPriceNet}
                          onChange={(e) =>
                            handleUpdateDraftProductRow(item.id, 'packPriceNet', parseFloat(e.target.value) || 0)
                          }
                          className="w-full px-2 py-1.5 rounded-lg bg-slate-950 border border-emerald-500/40 text-emerald-400 font-mono font-bold text-right"
                        />
                      </div>

                      <div className="sm:col-span-1">
                        <label className="text-[10px] text-slate-400 block mb-0.5">ΦΠΑ</label>
                        <select
                          value={item.vatRate}
                          onChange={(e) =>
                            handleUpdateDraftProductRow(item.id, 'vatRate', Number(e.target.value) as 13 | 24)
                          }
                          className="w-full px-1.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-white font-mono"
                        >
                          <option value={13}>13%</option>
                          <option value={24}>24%</option>
                        </select>
                      </div>

                      <div className="sm:col-span-1">
                        <label className="text-[10px] text-slate-400 block mb-0.5">Στοκ</label>
                        <input
                          type="number"
                          step="0.5"
                          value={item.currentStock}
                          onChange={(e) =>
                            handleUpdateDraftProductRow(item.id, 'currentStock', parseFloat(e.target.value) || 0)
                          }
                          className="w-full px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-white font-mono text-right"
                        />
                      </div>

                      <div className="sm:col-span-1">
                        <label className="text-[10px] text-amber-400 block mb-0.5">Όριο Min</label>
                        <input
                          type="number"
                          step="0.5"
                          value={item.minThreshold}
                          onChange={(e) =>
                            handleUpdateDraftProductRow(item.id, 'minThreshold', parseFloat(e.target.value) || 0)
                          }
                          className="w-full px-2 py-1.5 rounded-lg bg-slate-950 border border-amber-500/30 text-amber-300 font-mono text-right"
                        />
                      </div>

                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleRemoveDraftProductRow(item.id)}
                          className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/25 transition"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowSupplierModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
              >
                Ακύρωση
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold shadow-lg shadow-emerald-500/10"
              >
                {editingSupplier
                  ? 'Αποθήκευση Προμηθευτή & Τιμοκαταλόγου'
                  : 'Καταχώρηση Προμηθευτή & Προϊόντων'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal 3: Προσθήκη / Επεξεργασία Είδους */}
      {catalogModalSupplierId !== null && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveCatalogProduct}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-lg space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-extrabold text-white">
                {editingCatalogProduct ? `Επεξεργασία Είδους: ${editingCatalogProduct.name}` : 'Προσθήκη Είδους στον Τιμοκατάλογο'}
              </h3>
              <button
                type="button"
                onClick={() => setCatalogModalSupplierId(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Κωδικός SKU:</label>
                <input
                  type="text"
                  value={prodSku}
                  onChange={(e) => setProdSku(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Συντελεστής ΦΠΑ:</label>
                <select
                  value={prodVat}
                  onChange={(e) => setProdVat(Number(e.target.value) as 13 | 24)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-bold"
                >
                  <option value={13}>ΦΠΑ 13%</option>
                  <option value={24}>ΦΠΑ 24%</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="text-slate-400 block mb-1 font-bold">Ονομασία Προϊόντος *</label>
                <input
                  type="text"
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-bold"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Συσκευασία Παραγγελίας:</label>
                <input
                  type="text"
                  value={prodPackName}
                  onChange={(e) => setProdPackName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-bold">Τιμή Συσκευασίας προ ΦΠΑ (€):</label>
                <input
                  type="number"
                  step="0.01"
                  value={prodPackPrice}
                  onChange={(e) => setProdPackPrice(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-emerald-500/40 text-emerald-400 font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Τρέχον Απόθεμα:</label>
                <input
                  type="number"
                  step="0.5"
                  value={prodStock}
                  onChange={(e) => setProdStock(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Όριο Έλλειψης (Min):</label>
                <input
                  type="number"
                  step="0.5"
                  value={prodMinThreshold}
                  onChange={(e) => setProdMinThreshold(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-amber-400 font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setCatalogModalSupplierId(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
              >
                Ακύρωση
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold shadow"
              >
                Αποθήκευση στον Τιμοκατάλογο
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}