"use client";

import React, { useMemo, useState, type FormEvent } from "react";
import {
  Home, Utensils, Box, BookOpen, Truck, Receipt, Users, BarChart3,
  Settings, Bell, Calendar, ChevronDown, Crown, Search, Plus,
  CheckCircle2, Clock, Leaf, Package, History,
  ShoppingCart, Zap, Pencil, Trash2, MoreHorizontal, ClipboardCheck
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminActionDialog } from "@/components/admin/AdminActionDialog";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useCafeStore } from "@/store";
import { initialSuppliers, purchaseStatuses, recentReceptions } from "@/data/common.data";
import type { PurchaseOrder as CafePurchaseOrder, Supplier as CafeSupplier } from "@/types/cafe";

type PurchaseOrder = {
  id: string;
  supplierId: number;
  supplier: string;
  date: string;
  amount: number;
  status: CafePurchaseOrder["status"];
  statusColor: string;
  dotColor: string;
};

type Supplier = CafeSupplier & {
  desc: string;
  icon: LucideIcon;
  color: string;
};

type PurchaseForm = Pick<PurchaseOrder, "supplier" | "date" | "status"> & { amount: string };
type SupplierForm = Pick<Supplier, "name" | "desc">;

const emptyPurchaseForm: PurchaseForm = {
  supplier: "AgroBénin SARL",
  date: getTodayInputValue(),
  amount: "",
  status: "En cours",
};
const emptySupplierForm: SupplierForm = { name: "", desc: "" };

function getTodayInputValue(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function purchaseStatusAppearance(status: string) {
  if (status === "Réceptionnée") return { statusColor: "bg-emerald-50 text-emerald-800", dotColor: "bg-emerald-500" };
  if (status === "Annulée") return { statusColor: "bg-rose-50 text-rose-800", dotColor: "bg-rose-500" };
  return { statusColor: "bg-amber-50 text-amber-800", dotColor: "bg-amber-500" };
}

function formatPurchaseDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric" })
    .format(new Date(`${value}T00:00:00`));
}

function formatPurchaseAmount(value: number) {
  return `${value.toLocaleString("fr-FR")} FCFA`;
}

export default function AdminAchatsPage() {
  const [activeTab, setActiveTab] = useState<"toutes" | "en-cours" | "receptionnees" | "annulees">("toutes");
  const cafePurchaseOrders = useCafeStore((state) => state.purchaseOrders);
  const setCafePurchaseOrders = useCafeStore((state) => state.setPurchaseOrders);
  const cafeSuppliers = useCafeStore((state) => state.suppliers);
  const setCafeSuppliers = useCafeStore((state) => state.setSuppliers);
  const suppliers: Supplier[] = cafeSuppliers.map((supplier, index) => ({
    ...supplier,
    desc: supplier.description,
    icon: index % 2 === 0 ? Truck : Leaf,
    color: index % 2 === 0 ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-800",
  }));
  const purchaseOrders: PurchaseOrder[] = cafePurchaseOrders.map((order) => {
    const style = purchaseStatusAppearance(order.status);
    return {
      ...order,
      supplier: cafeSuppliers.find((supplier) => supplier.id === order.supplierId)?.name ?? "Fournisseur inconnu",
      ...style,
    };
  });
  const [search, setSearch] = useState("");
  const [supplierFilter, setSupplierFilter] = useState("all");
  const [periodFilter, setPeriodFilter] = useState("month");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [purchaseDialogOpen, setPurchaseDialogOpen] = useState(false);
  const [editingPurchase, setEditingPurchase] = useState<PurchaseOrder | null>(null);
  const [deletingPurchase, setDeletingPurchase] = useState<PurchaseOrder | null>(null);
  const [purchaseForm, setPurchaseForm] = useState<PurchaseForm>({
    ...emptyPurchaseForm,
    supplier: initialSuppliers[0]?.name ?? "",
    date: getTodayInputValue(),
  });
  const [supplierDialogOpen, setSupplierDialogOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [deletingSupplier, setDeletingSupplier] = useState<Supplier | null>(null);
  const [supplierForm, setSupplierForm] = useState<SupplierForm>(emptySupplierForm);
  const [supplierFormError, setSupplierFormError] = useState("");
  const [receiveDialogOpen, setReceiveDialogOpen] = useState(false);
  const [receiveOrderId, setReceiveOrderId] = useState("");

  const currentMonth = getTodayInputValue().slice(0, 7);
  const filteredOrders = useMemo(() => purchaseOrders.filter((order) => {
    const matchesSearch = `${order.id} ${order.supplier}`.toLowerCase().includes(search.trim().toLowerCase());
    const matchesSupplier = supplierFilter === "all" || order.supplier === supplierFilter;
    const matchesPeriod = periodFilter === "all" || order.date.startsWith(currentMonth);
    const matchesTab = activeTab === "toutes"
      || (activeTab === "en-cours" && order.status === "En cours")
      || (activeTab === "receptionnees" && order.status === "Réceptionnée")
      || (activeTab === "annulees" && order.status === "Annulée");
    return matchesSearch && matchesSupplier && matchesPeriod && matchesTab;
  }).sort((a, b) => b.date.localeCompare(a.date)), [activeTab, currentMonth, periodFilter, purchaseOrders, search, supplierFilter]);
  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const page = Math.min(currentPage, totalPages);
  const pageOrders = filteredOrders.slice((page - 1) * pageSize, page * pageSize);
  const pendingOrders = purchaseOrders.filter((order) => order.status === "En cours");
  const receivedOrders = purchaseOrders.filter((order) => order.status === "Réceptionnée");
  const totalPurchaseAmount = purchaseOrders.reduce((sum, order) => sum + order.amount, 0);
  const currentMonthAmount = purchaseOrders
    .filter((order) => order.date.startsWith(currentMonth))
    .reduce((sum, order) => sum + order.amount, 0);

  const openPurchaseDialog = (order?: PurchaseOrder) => {
    setEditingPurchase(order ?? null);
    setPurchaseForm(order
      ? { supplier: order.supplier, date: order.date, amount: String(order.amount), status: order.status }
      : { ...emptyPurchaseForm, supplier: suppliers[0]?.name ?? "", date: getTodayInputValue() });
    setPurchaseDialogOpen(true);
  };

  const savePurchase = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const amount = Number(purchaseForm.amount);
    const supplierId = suppliers.find((supplier) => supplier.name === purchaseForm.supplier)?.id;
    if (supplierId === undefined) return;
    const values = {
      supplierId,
      date: purchaseForm.date,
      amount,
      status: purchaseForm.status,
    };

    if (editingPurchase) {
      setCafePurchaseOrders((current) => current.map((order) =>
        order.id === editingPurchase.id ? { ...order, ...values } : order
      ));
    } else {
      const maxOrderNumber = Math.max(0, ...purchaseOrders.map((order) => Number(order.id.replace("ACH-", ""))));
      setCafePurchaseOrders((current) => [{
        id: `ACH-${String(maxOrderNumber + 1).padStart(3, "0")}`,
        ...values,
      }, ...current]);
    }

    setPurchaseDialogOpen(false);
    setEditingPurchase(null);
    setCurrentPage(1);
  };

  const deletePurchase = () => {
    if (!deletingPurchase) return;
    setCafePurchaseOrders((current) => current.filter((order) => order.id !== deletingPurchase.id));
    setDeletingPurchase(null);
  };

  const openSupplierDialog = (supplier?: Supplier) => {
    setEditingSupplier(supplier ?? null);
    setSupplierForm(supplier ? { name: supplier.name, desc: supplier.desc } : emptySupplierForm);
    setSupplierFormError("");
    setSupplierDialogOpen(true);
  };

  const saveSupplier = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = { name: supplierForm.name.trim(), desc: supplierForm.desc.trim() };
    const duplicateSupplier = suppliers.some((supplier) =>
      supplier.id !== editingSupplier?.id && supplier.name.toLowerCase() === values.name.toLowerCase()
    );
    if (duplicateSupplier) {
      setSupplierFormError("Ce fournisseur existe déjà.");
      return;
    }

    if (editingSupplier) {
      setCafeSuppliers((current) => current.map((supplier) =>
        supplier.id === editingSupplier.id ? { ...supplier, name: values.name, description: values.desc } : supplier
      ));
    } else {
      setCafeSuppliers((current) => [
        ...current,
        { id: Math.max(0, ...current.map((supplier) => supplier.id)) + 1, name: values.name, description: values.desc },
      ]);
    }

    setSupplierDialogOpen(false);
    setEditingSupplier(null);
  };

  const deleteSupplier = () => {
    if (!deletingSupplier || suppliers.length <= 1
      || purchaseOrders.some((order) => order.supplierId === deletingSupplier.id)) return;
    setCafeSuppliers((current) => current.filter((supplier) => supplier.id !== deletingSupplier.id));
    setDeletingSupplier(null);
  };

  const openReceiveDialog = () => {
    setReceiveOrderId(pendingOrders[0]?.id ?? "");
    setReceiveDialogOpen(true);
  };

  const receivePurchase = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCafePurchaseOrders((current) => current.map((order) =>
      order.id === receiveOrderId ? { ...order, status: "Réceptionnée" } : order
    ));
    setReceiveDialogOpen(false);
  };

  return (
    <div className="min-h-screen w-full min-w-0 bg-[#FCF8F2] flex font-body text-[#1A241E] antialiased">
      
      <AdminSidebar activePage="achats" />

      {/* ================= CONTENU PRINCIPAL ================= */}
      <main className="min-w-0 flex-1 overflow-y-auto min-h-screen p-4 pt-20 sm:px-6 md:pt-8 xl:p-8">
        
        {/* Header Top */}
        <header className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="p-2.5 bg-[#0C3D21] rounded-xl text-white mt-1 shadow-sm">
              <Truck size={24} />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">Achats & Approvisionnement</h1>
              <p className="text-gray-500 mt-0.5 text-sm">Gérez vos achats, fournisseurs et réceptions de marchandises.</p>
            </div>
          </div>
          
          <div className="flex max-w-full flex-wrap items-center gap-2 sm:gap-3 sm:justify-end">
            <button className="bg-white px-4 py-2 rounded-full shadow-sm border border-gray-200 flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Calendar size={16} className="text-gray-500" /> Lun. 08 Déc. 2026 <ChevronDown size={14} />
            </button>
            <button className="relative p-2.5 bg-white rounded-full shadow-sm text-gray-600 border border-gray-200">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <img src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop" alt="Admin" className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm" />
          </div>
        </header>

        {/* 1. KPI CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-6">
          <PurchaseKpiCard 
            title="Achats du mois" 
            value={formatPurchaseAmount(currentMonthAmount)} 
            trend="+12,5 % vs mois dernier" 
            trendUp={true}
            icon={<ShoppingCart size={22} className="text-[#0C3D21]" />}
            bgColor="bg-[#F0F9F4]"
            iconBg="bg-[#D1F2DF]"
          />
          <PurchaseKpiCard 
            title="Commandes en cours" 
            value={String(pendingOrders.length)} 
            icon={<ShoppingCart size={22} className="text-[#B45309]" />}
            bgColor="bg-[#FFFBF0]"
            iconBg="bg-[#FCE9BC]"
          />
          <PurchaseKpiCard 
            title="Commandes réceptionnées" 
            value={String(receivedOrders.length)} 
            icon={<Box size={22} className="text-[#B91C1C]" />}
            bgColor="bg-[#FFF5F5]"
            iconBg="bg-[#FED7D7]"
          />
          <PurchaseKpiCard 
            title="Fournisseurs actifs" 
            value={String(suppliers.length)} 
            icon={<Users size={22} className="text-[#0C3D21]" />}
            bgColor="bg-[#F0F9F4]"
            iconBg="bg-[#D1F2DF]"
          />
        </div>

        {/* 2. LAYOUT PRINCIPAL */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6 items-start">
          
          {/* Colonne Gauche (2/3) : Commandes */}
          <div className="xl:col-span-2 space-y-6">
            
            {/* Commandes d'achat */}
            <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-sm border border-gray-100">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2">
                  <Box size={20} className="text-[#0C3D21]" /> Commandes d'achat
                </h3>
                <Button type="button" onClick={() => openPurchaseDialog()} className="h-9 rounded-full bg-[#0C3D21] px-4 text-xs font-bold text-white hover:bg-[#072B17]">
                  <Plus size={14} /> Nouvelle commande
                </Button>
              </div>

              {/* Onglets */}
              <div className="flex gap-1.5 mb-4 overflow-x-auto pb-1">
                {[
                  { id: "toutes", label: `Toutes (${purchaseOrders.length})` },
                  { id: "en-cours", label: `En cours (${pendingOrders.length})` },
                  { id: "receptionnees", label: `Réceptionnées (${receivedOrders.length})` },
                  { id: "annulees", label: `Annulées (${purchaseOrders.filter((order) => order.status === "Annulée").length})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id as typeof activeTab);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap transition-all
                      ${activeTab === tab.id ? "bg-[#0C3D21] text-white shadow-sm" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Filtres */}
              <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                <div className="relative flex-1 min-w-[180px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                  <Input 
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Rechercher une commande..." 
                    aria-label="Rechercher une commande"
                    className="h-10 border-gray-200 bg-gray-50 pl-9 text-sm focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30"
                  />
                </div>
                <Select value={supplierFilter} onValueChange={(value) => { setSupplierFilter(value); setCurrentPage(1); }}>
                  <SelectTrigger className="h-10 bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30">
                    <SelectValue placeholder="Tous les fournisseurs" />
                  </SelectTrigger>
                  <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
                    <SelectItem value="all">Tous les fournisseurs</SelectItem>
                    {suppliers.map((supplier) => <SelectItem key={supplier.id} value={supplier.name}>{supplier.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={periodFilter} onValueChange={(value) => { setPeriodFilter(value); setCurrentPage(1); }}>
                  <SelectTrigger className="h-10 bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30">
                    <SelectValue placeholder="Toutes les périodes" />
                  </SelectTrigger>
                  <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
                    <SelectItem value="month">Ce mois</SelectItem>
                    <SelectItem value="all">Toutes les périodes</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Tableau */}
              <div className="overflow-x-auto">
                <Table className="min-w-[700px]">
                  <TableHeader>
                    <TableRow className="border-gray-100 hover:bg-transparent">
                      <TableHead className="text-xs font-semibold text-gray-500">N° commande</TableHead>
                      <TableHead className="text-xs font-semibold text-gray-500">Fournisseur</TableHead>
                      <TableHead className="text-xs font-semibold text-gray-500">Date</TableHead>
                      <TableHead className="text-right text-xs font-semibold text-gray-500">Montant</TableHead>
                      <TableHead className="text-xs font-semibold text-gray-500">Statut</TableHead>
                      <TableHead className="w-12" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pageOrders.map((order) => (
                      <TableRow key={order.id} className="border-gray-100 transition-colors hover:bg-emerald-50/40">
                        <TableCell className="font-bold text-[#0C3D21]">{order.id}</TableCell>
                        <TableCell className="font-medium text-gray-800">{order.supplier}</TableCell>
                        <TableCell className="whitespace-nowrap text-gray-500">{formatPurchaseDate(order.date)}</TableCell>
                        <TableCell className="text-right font-semibold tabular-nums text-gray-900">{formatPurchaseAmount(order.amount)}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={`gap-1.5 border-transparent ${order.statusColor}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${order.dotColor}`} />
                            {order.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button type="button" variant="ghost" size="icon" aria-label={`Actions pour ${order.id}`} className="h-8 w-8 text-gray-500 hover:bg-gray-100">
                                <MoreHorizontal size={17} />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="border-gray-200 bg-white text-gray-800 shadow-lg">
                              <DropdownMenuItem onSelect={() => openPurchaseDialog(order)} className="cursor-pointer focus:bg-emerald-50 focus:text-[#0C3D21]">
                                <Pencil size={14} className="mr-2 text-emerald-700" /> Modifier
                              </DropdownMenuItem>
                              {order.status === "En cours" && (
                                <DropdownMenuItem onSelect={() => { setReceiveOrderId(order.id); setReceiveDialogOpen(true); }} className="cursor-pointer focus:bg-emerald-50 focus:text-[#0C3D21]">
                                  <ClipboardCheck size={14} className="mr-2 text-emerald-700" /> Enregistrer la réception
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onSelect={() => setDeletingPurchase(order)} className="cursor-pointer text-rose-700 focus:bg-rose-50 focus:text-rose-800">
                                <Trash2 size={14} className="mr-2" /> Supprimer
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                    {pageOrders.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center text-sm text-gray-500">
                          Aucune commande ne correspond à ces filtres.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              <div className="mt-4 flex flex-col gap-3 border-t border-gray-100 pt-3 text-xs sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 text-gray-500">
                  <span>Afficher</span>
                  <Select value={String(pageSize)} onValueChange={(value) => { setPageSize(Number(value)); setCurrentPage(1); }}>
                    <SelectTrigger className="h-8 w-[88px] border-gray-200 bg-white text-xs focus-visible:ring-[#0C3D21]/30">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="border-gray-200 bg-white text-gray-900">
                      <SelectItem value="5">5 / page</SelectItem>
                      <SelectItem value="10">10 / page</SelectItem>
                    </SelectContent>
                  </Select>
                  <span>{filteredOrders.length ? `${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, filteredOrders.length)} sur ${filteredOrders.length}` : "0 résultat"}</span>
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="text-gray-500">Page {page} / {totalPages}</span>
                  <div className="flex gap-1">
                    <Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => setCurrentPage((current) => Math.max(1, current - 1))} className="h-8 border-gray-200 px-3">Précédent</Button>
                    <Button type="button" variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setCurrentPage((current) => Math.min(totalPages, current + 1))} className="h-8 border-gray-200 px-3">Suivant</Button>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Colonne Droite (1/3) : Fournisseurs + Dernières réceptions */}
          <div className="space-y-6">
            
            {/* Fournisseurs */}
            <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="font-bold text-base text-gray-900 flex items-center gap-2">
                  <Users size={18} className="text-[#0C3D21]" /> Fournisseurs ({suppliers.length})
                </h3>
                <Button type="button" onClick={() => openSupplierDialog()} className="h-8 rounded-full bg-[#0C3D21] px-3 text-xs font-bold text-white hover:bg-[#072B17]">
                  <Plus size={12} /> Ajouter
                </Button>
              </div>

              <div className="space-y-3">
                {suppliers.map((sup) => {
                  const Icon = sup.icon;
                  return (
                    <div key={sup.id} className="flex items-center justify-between gap-2 rounded-xl p-1.5 transition-colors hover:bg-gray-50">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl ${sup.color}`}>
                          <Icon size={16} />
                        </div>
                        <div>
                          <p className="font-bold text-xs text-gray-900">{sup.name}</p>
                          <p className="text-[10px] text-gray-500">{sup.desc}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="bg-[#DCFCE7] text-[#166534] text-[10px] font-bold px-2 py-0.5 rounded-full">Actif</span>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button type="button" variant="ghost" size="icon" aria-label={`Actions pour ${sup.name}`} className="h-8 w-8 text-gray-500 hover:bg-gray-100">
                              <MoreHorizontal size={16} />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="border-gray-200 bg-white text-gray-800 shadow-lg">
                            <DropdownMenuItem onSelect={() => openSupplierDialog(sup)} className="cursor-pointer focus:bg-emerald-50 focus:text-[#0C3D21]">
                              <Pencil size={14} className="mr-2 text-emerald-700" /> Modifier
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem disabled={suppliers.length <= 1} onSelect={() => setDeletingSupplier(sup)} className="cursor-pointer text-rose-700 focus:bg-rose-50 focus:text-rose-800">
                              <Trash2 size={14} className="mr-2" /> Supprimer
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="mt-3 border-t border-gray-100 pt-3 text-xs text-gray-500">
                {suppliers.length} fournisseur{suppliers.length > 1 ? "s" : ""} enregistré{suppliers.length > 1 ? "s" : ""}.
              </p>
            </div>

            {/* Dernières réceptions */}
            <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
              <h3 className="font-bold text-base text-gray-900 flex items-center gap-2 mb-4">
                <Package size={18} className="text-[#0C3D21]" /> Dernières réceptions
              </h3>
              
              <div className="space-y-3">
                {recentReceptions.map((rec, idx) => (
                  <div key={idx} className="flex items-center justify-between p-1.5">
                    <div className="flex items-center gap-3">
                      <img src={rec.image} alt={rec.name} className="w-10 h-10 rounded-xl object-cover shadow-sm" />
                      <div>
                        <p className="font-bold text-xs text-gray-900">{rec.name}</p>
                        <p className="text-[10px] text-gray-500">{rec.ref}</p>
                      </div>
                    </div>
                    <span className="bg-[#DCFCE7] text-[#166534] text-[10px] font-bold px-2 py-0.5 rounded-full">Réceptionnée</span>
                  </div>
                ))}
              </div>

              <button type="button" onClick={() => { setActiveTab("receptionnees"); setPeriodFilter("all"); setCurrentPage(1); }} className="w-full mt-3 pt-3 border-t border-gray-100 text-xs font-bold text-gray-600 flex justify-between items-center hover:text-[#0C3D21]">
                Voir l'historique des réceptions <ChevronDown size={14} className="-rotate-90" />
              </button>
            </div>

          </div>
        </div>

        {/* 3. ACTIONS RAPIDES */}
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2 mb-4">
            <Zap size={20} className="text-[#0C3D21]" /> Actions rapides
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            
            <button type="button" onClick={() => openPurchaseDialog()} className="bg-[#E8F5E9] hover:bg-[#DCFCE7] p-5 rounded-2xl flex flex-col items-center text-center transition-colors border border-green-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C3D21]">
              <div className="p-2 bg-white rounded-full text-[#0C3D21] shadow-sm mb-2">
                <ShoppingCart size={22} />
              </div>
              <h4 className="font-bold text-gray-900 text-sm">Créer un achat</h4>
              <p className="text-[11px] text-gray-600 mt-1">Passer une nouvelle commande</p>
            </button>

            <button type="button" onClick={openReceiveDialog} disabled={pendingOrders.length === 0} className="bg-[#FEF9E7] hover:bg-[#FEF3C7] disabled:cursor-not-allowed disabled:opacity-50 p-5 rounded-2xl flex flex-col items-center text-center transition-colors border border-yellow-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B45309]">
              <div className="p-2 bg-white rounded-full text-[#B45309] shadow-sm mb-2">
                <ClipboardCheck size={22} />
              </div>
              <h4 className="font-bold text-gray-900 text-sm">Enregistrer une réception</h4>
              <p className="text-[11px] text-gray-600 mt-1">Valider les articles reçus</p>
            </button>

            <button type="button" onClick={() => openSupplierDialog()} className="bg-[#F5F3FF] hover:bg-[#EDE9FE] p-5 rounded-2xl flex flex-col items-center text-center transition-colors border border-purple-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-700">
              <div className="p-2 bg-white rounded-full text-[#6D28D9] shadow-sm mb-2">
                <Users size={22} />
              </div>
              <h4 className="font-bold text-gray-900 text-sm">Gérer les fournisseurs</h4>
              <p className="text-[11px] text-gray-600 mt-1">Ajouter ou modifier un fournisseur</p>
            </button>

            <button type="button" onClick={() => { setActiveTab("toutes"); setPeriodFilter("all"); setCurrentPage(1); }} className="bg-[#ECFDF5] hover:bg-[#D1FAE5] p-5 rounded-2xl flex flex-col items-center text-center transition-colors border border-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700">
              <div className="p-2 bg-white rounded-full text-[#047857] shadow-sm mb-2">
                <History size={22} />
              </div>
              <h4 className="font-bold text-gray-900 text-sm">Historique des achats</h4>
              <p className="text-[11px] text-gray-600 mt-1">Consulter toutes les commandes</p>
            </button>

          </div>
        </section>

        <AdminActionDialog
          action={editingPurchase ? "edit" : "create"}
          open={purchaseDialogOpen}
          onOpenChange={(open) => {
            setPurchaseDialogOpen(open);
            if (!open) setEditingPurchase(null);
          }}
          onSubmit={savePurchase}
          title={editingPurchase ? "Modifier la commande" : "Créer une commande"}
          description="Renseignez le fournisseur, la date et le montant de la commande."
          confirmLabel={editingPurchase ? "Enregistrer les modifications" : "Créer la commande"}
        >
          <div className="space-y-2">
            <label htmlFor="purchase-supplier" className="text-sm font-medium text-gray-700">Fournisseur</label>
            <Select value={purchaseForm.supplier} onValueChange={(value) => setPurchaseForm((current) => ({ ...current, supplier: value }))}>
              <SelectTrigger id="purchase-supplier" className="bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30">
                <SelectValue placeholder="Sélectionner un fournisseur" />
              </SelectTrigger>
              <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
                {suppliers.map((supplier) => <SelectItem key={supplier.id} value={supplier.name}>{supplier.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="purchase-date" className="text-sm font-medium text-gray-700">Date de commande</label>
              <Input id="purchase-date" type="date" required value={purchaseForm.date} onChange={(event) => setPurchaseForm((current) => ({ ...current, date: event.target.value }))} className="bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30" />
            </div>
            <div className="space-y-2">
              <label htmlFor="purchase-amount" className="text-sm font-medium text-gray-700">Montant (FCFA)</label>
              <Input id="purchase-amount" type="number" min="1" step="1" required value={purchaseForm.amount} onChange={(event) => setPurchaseForm((current) => ({ ...current, amount: event.target.value }))} placeholder="Ex. 25000" className="bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30" />
            </div>
          </div>
          <div className="space-y-2">
            <label htmlFor="purchase-status" className="text-sm font-medium text-gray-700">Statut</label>
            <Select value={purchaseForm.status} onValueChange={(value) => {
              const status = purchaseStatuses.find((item) => item === value);
              if (status) setPurchaseForm((current) => ({ ...current, status }));
            }}>
              <SelectTrigger id="purchase-status" className="bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
                {purchaseStatuses.map((status) => <SelectItem key={status} value={status}>{status}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </AdminActionDialog>

        <AdminActionDialog
          action="delete"
          open={Boolean(deletingPurchase)}
          onOpenChange={(open) => { if (!open) setDeletingPurchase(null); }}
          onConfirm={deletePurchase}
          title="Supprimer cette commande ?"
          description={deletingPurchase ? `La commande ${deletingPurchase.id} sera supprimée de cette liste.` : ""}
          confirmLabel="Supprimer la commande"
        />

        <AdminActionDialog
          action={editingSupplier ? "edit" : "create"}
          open={supplierDialogOpen}
          onOpenChange={(open) => {
            setSupplierDialogOpen(open);
            if (!open) {
              setEditingSupplier(null);
              setSupplierFormError("");
            }
          }}
          onSubmit={saveSupplier}
          title={editingSupplier ? "Modifier le fournisseur" : "Ajouter un fournisseur"}
          description="Les coordonnées sont utilisées pour identifier les commandes associées."
          confirmLabel={editingSupplier ? "Enregistrer" : "Ajouter le fournisseur"}
        >
          <div className="space-y-2">
            <label htmlFor="supplier-name" className="text-sm font-medium text-gray-700">Nom du fournisseur</label>
            <Input id="supplier-name" required value={supplierForm.name} onChange={(event) => { setSupplierFormError(""); setSupplierForm((current) => ({ ...current, name: event.target.value })); }} placeholder="Ex. AgroBénin SARL" className="bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30" />
          </div>
          <div className="space-y-2">
            <label htmlFor="supplier-description" className="text-sm font-medium text-gray-700">Produits fournis</label>
            <Input id="supplier-description" required value={supplierForm.desc} onChange={(event) => setSupplierForm((current) => ({ ...current, desc: event.target.value }))} placeholder="Ex. Fruits et légumes" className="bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30" />
          </div>
          {supplierFormError && <p role="alert" className="text-sm text-rose-700">{supplierFormError}</p>}
        </AdminActionDialog>

        <AdminActionDialog
          action="delete"
          open={Boolean(deletingSupplier)}
          onOpenChange={(open) => { if (!open) setDeletingSupplier(null); }}
          onConfirm={deleteSupplier}
          title="Supprimer ce fournisseur ?"
          description={deletingSupplier
            ? purchaseOrders.some((order) => order.supplier === deletingSupplier.name)
              ? "Ce fournisseur est associé à une commande et ne peut pas être supprimé."
              : `Le fournisseur ${deletingSupplier.name} sera retiré de la liste.`
            : ""}
          confirmLabel="Supprimer le fournisseur"
          confirmDisabled={!deletingSupplier || suppliers.length <= 1 || purchaseOrders.some((order) => order.supplier === deletingSupplier.name)}
        />

        <AdminActionDialog
          action="edit"
          open={receiveDialogOpen}
          onOpenChange={setReceiveDialogOpen}
          onSubmit={receivePurchase}
          title="Enregistrer une réception"
          description="Sélectionnez la commande dont les articles viennent d’être reçus."
          confirmLabel="Confirmer la réception"
          confirmDisabled={!receiveOrderId || pendingOrders.length === 0}
        >
          <div className="space-y-2">
            <label htmlFor="receive-order" className="text-sm font-medium text-gray-700">Commande à réceptionner</label>
            <Select value={receiveOrderId} onValueChange={setReceiveOrderId}>
              <SelectTrigger id="receive-order" className="bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30">
                <SelectValue placeholder="Sélectionner une commande" />
              </SelectTrigger>
              <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
                {pendingOrders.map((order) => <SelectItem key={order.id} value={order.id}>{order.id} · {order.supplier}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </AdminActionDialog>

      </main>
    </div>
  );
}

function PurchaseKpiCard({ title, value, trend, trendUp, icon, bgColor, iconBg }: any) {
  return (
    <div className={`${bgColor} rounded-2xl p-4 border border-white shadow-sm flex flex-col justify-between`}>
      <div className="flex justify-between items-start mb-1">
        <div className={`${iconBg} p-2 rounded-xl`}>
          {icon}
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-[10px] font-bold ${trendUp ? 'text-green-600' : 'text-red-500'}`}>
            <span>↗</span> {trend}
          </div>
        )}
      </div>
      <div className="mt-1">
        <p className="text-xs font-semibold text-gray-600 mb-0.5">{title}</p>
        <p className="text-xl font-black text-gray-900">{value}</p>
      </div>
    </div>
  );
}