"use client";

import React, { useState, type FormEvent } from "react";
import {
  Home, Utensils, Box, BookOpen, Truck, Receipt, Users, BarChart3,
  Settings, Bell, Calendar, ChevronDown, Crown, TrendingUp, Award,
  Download,   FileText, ShoppingCart,
  Coins, Wallet, Package, UserCheck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminActionDialog } from "@/components/admin/AdminActionDialog";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useCafeStore } from "@/store";
import { periodReports, reportCards, topSellingProducts } from "@/data/common.data";

const formatCurrency = (value: number) => `${value.toLocaleString("fr-FR")} FCFA`;
const topProducts = topSellingProducts.map((product) => ({
  ...product,
  qty: product.quantity,
  revenue: formatCurrency(product.revenue),
}));
const periodSummary = periodReports.map((period) => ({
  ...period,
  revenue: formatCurrency(period.revenue),
  expenses: formatCurrency(period.expenses),
  result: formatCurrency(period.result),
  margin: `${period.margin.toLocaleString("fr-FR")} %`,
}));
const reportAppearance = {
  sales: { icon: BarChart3, color: "text-[#0C3D21]", bg: "bg-[#E8F5E9] border-green-100" },
  stock: { icon: Box, color: "text-[#B45309]", bg: "bg-[#FEF9E7] border-yellow-100" },
  expenses: { icon: Coins, color: "text-[#6D28D9]", bg: "bg-[#F5F3FF] border-purple-100" },
  staff: { icon: Users, color: "text-[#047857]", bg: "bg-[#ECFDF5] border-emerald-100" },
} as const;

function csvCell(value: string | number) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

export default function AdminRapportsPage() {
  const ingredients = useCafeStore((state) => state.ingredients);
  const expenses = useCafeStore((state) => state.expenses);
  const currentOrders = useCafeStore((state) => state.serviceOrders);
  const historicalOrders = useCafeStore((state) => state.historicalOrders);
  const totalRevenue = [...currentOrders, ...historicalOrders].reduce((sum, order) => sum + order.total, 0);
  const totalSales = currentOrders.length + historicalOrders.length;
  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const stockValue = ingredients.reduce((sum, ingredient) => sum + ingredient.value, 0);
  const [activeTab, setActiveTab] = useState("general");
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [exportType, setExportType] = useState("top-products");

  const exportReport = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const rows = exportType === "top-products"
      ? [
          ["Rang", "Produit", "Quantité vendue", "Chiffre d'affaires"],
          ...topProducts.map((product) => [product.rank, product.name, product.qty, product.revenue]),
        ]
      : [
          ["Période", "Chiffre d'affaires", "Dépenses", "Résultat", "Marge"],
          ...periodSummary.map((period) => [
            period.period,
            period.revenue,
            period.expenses,
            period.result,
            period.margin,
          ]),
        ];
    const csv = `\uFEFF${rows.map((row) => row.map(csvCell).join(";")).join("\n")}`;
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = exportType === "top-products" ? "top-produits.csv" : "synthese-par-periode.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setExportDialogOpen(false);
  };

  return (
    <div className="min-h-screen w-full min-w-0 bg-[#FCF8F2] flex font-body text-[#1A241E] antialiased">
      
      <AdminSidebar activePage="rapports" />

      {/* ================= CONTENU PRINCIPAL ================= */}
      <main className="min-w-0 flex-1 overflow-y-auto min-h-screen p-4 pt-20 sm:px-6 md:pt-8 xl:p-8">
        
        {/* Header Top */}
        <header className="flex flex-col gap-4 mb-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="p-2.5 bg-[#0C3D21] rounded-xl text-white mt-1 shadow-sm">
              <BarChart3 size={24} />
            </div>
            <div>
              <h2 className="text-3xl font-serif italic font-bold text-gray-900">Rapports & Statistiques</h2>
              <p className="text-gray-500 mt-0.5 text-sm">Analysez les performances de votre restaurant et prenez de meilleures décisions.</p>
            </div>
          </div>
          
          <div className="flex max-w-full flex-wrap items-center gap-2 sm:gap-3 sm:justify-end">
            <button className="bg-white px-4 py-2 rounded-full shadow-sm border border-gray-200 flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Calendar size={16} className="text-gray-500" /> Période : 01 – 08 Déc. 2026 <ChevronDown size={14} />
            </button>
            <button className="relative p-2.5 bg-white rounded-full shadow-sm text-gray-600 border border-gray-200">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <img src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop" alt="Admin" className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm" />
          </div>
        </header>

        {/* Onglets multi-domaines */}
        <div className="bg-white p-1.5 rounded-2xl shadow-sm border border-gray-200 flex gap-1 mb-6 overflow-x-auto">
          {[
            { id: "general", label: "Vue générale", icon: BarChart3 },
            { id: "ventes", label: "Ventes", icon: Utensils },
            { id: "stocks", label: "Stocks", icon: Box },
            { id: "achats", label: "Achats", icon: ShoppingCart },
            { id: "depenses", label: "Dépenses", icon: Receipt },
            { id: "personnel", label: "Personnel", icon: Users },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 min-w-[110px] px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all
                  ${isActive ? "bg-[#0C3D21] text-white shadow-sm" : "text-gray-600 hover:bg-gray-50"}`}
              >
                <Icon size={14} /> {tab.label}
              </button>
            );
          })}
        </div>

        {/* 1. KPI CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-6">
          <ReportKpiCard 
            title="Chiffre d'affaires" 
            value={formatCurrency(totalRevenue)}
            trend="Commandes en mémoire"
            icon={<Wallet size={22} className="text-[#0C3D21]" />}
            bgColor="bg-[#F0F9F4]"
            iconBg="bg-[#D1F2DF]"
          />
          <ReportKpiCard 
            title="Nombre de ventes" 
            value={String(totalSales)}
            trend="Commandes enregistrées"
            icon={<ShoppingCart size={22} className="text-[#B45309]" />}
            bgColor="bg-[#FFFBF0]"
            iconBg="bg-[#FCE9BC]"
          />
          <ReportKpiCard 
            title="Total des dépenses" 
            value={formatCurrency(totalExpenses)}
            trend="Dépenses enregistrées"
            icon={<Receipt size={22} className="text-[#B91C1C]" />}
            bgColor="bg-[#FFF5F5]"
            iconBg="bg-[#FED7D7]"
          />
          <ReportKpiCard 
            title="Valeur du stock" 
            value={formatCurrency(stockValue)}
            trend="Valeur actuelle"
            icon={<Package size={22} className="text-[#6D28D9]" />}
            bgColor="bg-[#F5F3FF]"
            iconBg="bg-[#EDE9FE]"
          />
        </div>

        {/* 2. TABLEAUX : Top 5 + Synthèse */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
          
          {/* Top 5 des produits */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
            <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2 mb-4">
              <Award size={20} className="text-[#0C3D21]" /> Top 5 des produits les plus vendus
            </h3>

            <div className="overflow-x-auto rounded-2xl border border-gray-100">
              <Table className="min-w-[600px]">
                <TableHeader className="bg-gray-50/80 [&_tr]:border-0">
                  <TableRow className="border-0 text-[11px] font-bold uppercase tracking-wide text-gray-500">
                    <TableHead className="px-3">#</TableHead>
                    <TableHead className="px-3">Produit</TableHead>
                    <TableHead className="px-3 text-center">Quantité</TableHead>
                    <TableHead className="px-3 text-right">Chiffre d’affaires</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topProducts.map((product) => (
                    <TableRow key={product.rank} className="border-0 even:bg-gray-50/50 hover:bg-emerald-50/50">
                      <TableCell className="px-3 py-3">
                        <Badge variant="outline" className={`border-transparent ${product.rank === 1 ? "bg-amber-50 text-amber-800" : "bg-gray-100 text-gray-600"}`}>
                          {product.rank}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-3 py-3">
                        <div className="flex items-center gap-2.5">
                          <img src={product.image} alt="" className="h-9 w-9 rounded-lg object-cover" />
                          <span className="font-semibold text-gray-900">{product.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="px-3 text-center font-medium">{product.qty}</TableCell>
                      <TableCell className="px-3 text-right font-semibold tabular-nums text-gray-900">{product.revenue}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Synthèse par période */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
            <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2 mb-4">
              <Calendar size={20} className="text-[#0C3D21]" /> Synthèse par période
            </h3>

            <div className="overflow-x-auto rounded-2xl border border-gray-100">
              <Table className="min-w-[700px]">
                <TableHeader className="bg-gray-50/80 [&_tr]:border-0">
                  <TableRow className="border-0 text-[11px] font-bold uppercase tracking-wide text-gray-500">
                    <TableHead className="px-3">Période</TableHead>
                    <TableHead className="px-3 text-right">Chiffre d’affaires</TableHead>
                    <TableHead className="px-3 text-right">Dépenses</TableHead>
                    <TableHead className="px-3 text-right">Résultat</TableHead>
                    <TableHead className="px-3 text-right">Marge</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {periodSummary.map((period) => (
                    <TableRow key={period.period} className="border-0 even:bg-gray-50/50 hover:bg-emerald-50/50">
                      <TableCell className="px-3 py-3 font-semibold text-gray-900">{period.period}</TableCell>
                      <TableCell className="px-3 text-right tabular-nums">{period.revenue}</TableCell>
                      <TableCell className="px-3 text-right tabular-nums text-gray-500">{period.expenses}</TableCell>
                      <TableCell className="px-3 text-right">
                        <Badge variant="outline" className="border-transparent bg-emerald-50 text-emerald-800">{period.result}</Badge>
                      </TableCell>
                      <TableCell className="px-3 text-right font-semibold tabular-nums text-gray-900">{period.margin}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

        </div>

        {/* 3. RAPPORTS DISPONIBLES */}
        <section className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2">
              <FileText size={20} className="text-[#0C3D21]" /> Rapports disponibles
            </h3>
            <Button
              type="button"
              onClick={() => setExportDialogOpen(true)}
              className="h-9 rounded-full bg-[#0C3D21] px-4 text-xs font-bold text-white hover:bg-[#072B17]"
            >
              <Download size={14} /> Exporter en CSV
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {reportCards.map((card, idx) => {
              const appearance = reportAppearance[card.icon];
              const Icon = appearance.icon;
              return (
                <article key={idx} className={`${appearance.bg} flex flex-col justify-between rounded-2xl border p-4`}>
                  <div className="flex items-center gap-2.5 mb-2">
                    <Icon size={18} className={appearance.color} />
                    <h4 className="font-bold text-gray-900 text-sm">{card.title}</h4>
                  </div>
                  <p className="text-[11px] leading-snug text-gray-600">{card.desc}</p>
                </article>
              );
            })}
          </div>
        </section>

      </main>

      <AdminActionDialog
        action="create"
        open={exportDialogOpen}
        onOpenChange={setExportDialogOpen}
        title="Exporter un rapport"
        description="Choisissez les données à télécharger au format CSV."
        onSubmit={exportReport}
        confirmLabel="Télécharger le CSV"
      >
        <label className="block space-y-2 text-sm font-medium text-gray-700">
          Contenu du rapport
          <Select value={exportType} onValueChange={setExportType}>
            <SelectTrigger className="w-full bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
              <SelectItem value="top-products">Produits les plus vendus</SelectItem>
              <SelectItem value="period-summary">Synthèse par période</SelectItem>
            </SelectContent>
          </Select>
        </label>
      </AdminActionDialog>
    </div>
  );
}

// --- SOUS-COMPOSANTS ---

function ReportKpiCard({ title, value, trend, icon, bgColor, iconBg }: any) {
  return (
    <div className={`${bgColor} rounded-2xl p-4 border border-white shadow-sm flex flex-col justify-between`}>
      <div className="flex justify-between items-start mb-1">
        <div className={`${iconBg} p-2 rounded-xl`}>
          {icon}
        </div>
      </div>
      <div className="mt-1">
        <p className="text-xs font-semibold text-gray-600 mb-0.5">{title}</p>
        <p className="text-xl font-black text-gray-900">{value}</p>
      </div>
      <div className="flex items-center justify-between mt-2">
        <span className="text-[10px] font-bold text-green-600 flex items-center gap-0.5">
          <TrendingUp size={11} /> {trend}
        </span>
      </div>
    </div>
  );
}