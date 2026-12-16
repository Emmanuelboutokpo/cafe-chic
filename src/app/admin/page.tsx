"use client";

import Link from "next/link";
import {
  ArrowUpRight, BarChart3, Bell, Box, Calendar, ChevronDown, Package, Plus, Receipt,
  ShoppingCart, TrendingDown, TrendingUp, Utensils, Wallet,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useCafeStore } from "@/store";
import { bestSellingDashboardProducts, reportCards, weeklyPerformance } from "@/data/common.data";

export default function AdminDashboard() {
  const products = useCafeStore((state) => state.products);
  const ingredients = useCafeStore((state) => state.ingredients);
  const expenses = useCafeStore((state) => state.expenses);
  const serviceOrders = useCafeStore((state) => state.serviceOrders);
  const historicalOrders = useCafeStore((state) => state.historicalOrders);
  const productRows = products.slice(0, 5).map((product) => ({
    ...product,
    price: `${product.price.toLocaleString("fr-FR")} FCFA`,
  }));
  const stockRows = ingredients.slice(0, 6).map((ingredient) => ({
    ...ingredient,
    quantity: `${ingredient.quantity} ${ingredient.unit}`,
    status: ingredient.quantity <= 0 ? "Rupture" : ingredient.quantity <= ingredient.minStock ? "Stock faible" : "En stock",
  }));
  const expenseRows = expenses.slice(0, 5).map((expense) => ({
    ...expense,
    date: new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric" })
      .format(new Date(`${expense.date}T00:00:00`)),
    amount: `${expense.amount.toLocaleString("fr-FR")} FCFA`,
  }));
  const reportRows = reportCards.map((report) => ({
    id: report.icon,
    name: report.title,
    description: report.desc,
  }));
  const totalRevenue = [...serviceOrders, ...historicalOrders].reduce((sum, order) => sum + order.total, 0);
  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const stockValue = ingredients.reduce((sum, ingredient) => sum + ingredient.value, 0);
  const orderCount = serviceOrders.length + historicalOrders.length;

  return (
    <div className="min-h-screen w-full min-w-0 bg-[#FCF8F2] flex font-body text-[#1A241E] antialiased">
      
      <AdminSidebar activePage="dashboard" />

      {/* ================= CONTENU PRINCIPAL ================= */}
      <main className="min-w-0 flex-1 overflow-y-auto min-h-screen p-4 pt-20 sm:px-6 md:pt-8 xl:p-8">
        
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-[#0C3D21]">
              Café Chic · Espace administration
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Tableau de bord
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Bonjour Emmanuel 👋 Voici les indicateurs clés de votre restaurant.
            </p>
          </div>

          <div className="flex max-w-full flex-wrap items-center gap-2 sm:gap-3 sm:justify-end">
            <button className="flex items-center gap-2 rounded-full border border-gray-100 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 transition-colors">
              <Calendar size={18} className="text-gray-500" /> Aujourd'hui <ChevronDown size={16} />
            </button>
            <button
              type="button"
              aria-label="Notifications"
              className="relative rounded-full border border-gray-100 bg-white p-2.5 text-gray-600 shadow-sm hover:text-[#0C3D21]"
            >
              <Bell size={22} />
              <span className="absolute top-2 right-2.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-red-500" />
            </button>
            <img
              src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop"
              alt="Admin"
              className="h-11 w-11 rounded-full border-2 border-white object-cover shadow-sm"
            />
          </div>
        </header>

        {/* 1. KPI CARDS */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-4 2xl:grid-cols-4">
          <KpiCard 
            title="Chiffre d'affaires" 
            value={`${totalRevenue.toLocaleString("fr-FR")} FCFA`}
            trend="Commandes en mémoire"
            trendUp={true} 
            icon={<Wallet size={24} className="text-[#0C3D21]" />}
            iconBg="bg-[#D1F2DF]"
          />
          <KpiCard 
            title="Commandes" 
            value={String(orderCount)}
            trend="Commandes enregistrées"
            trendUp={true} 
            icon={<ShoppingCart size={24} className="text-[#8B5A00]" />}
            iconBg="bg-[#FCE9BC]"
          />
          <KpiCard 
            title="Dépenses" 
            value={`${totalExpenses.toLocaleString("fr-FR")} FCFA`}
            trend="Dépenses enregistrées"
            trendUp={false} 
            icon={<TrendingDown size={24} className="text-[#9B2C2C]" />}
            iconBg="bg-[#FED7D7]"
          />
          <KpiCard 
            title="Valeur du stock" 
            value={`${stockValue.toLocaleString("fr-FR")} FCFA`}
            trend="Valeur du stock"
            trendUp={true} 
            icon={<Box size={24} className="text-[#0C3D21]" />}
            iconBg="bg-[#D1F2DF]"
          />
        </div>

        <section className="mb-8 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-bold text-gray-900">Actions rapides</h2>
              <p className="mt-1 text-sm text-gray-500">Accédez directement aux tâches courantes.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm" className="bg-[#0C3D21] text-white hover:bg-[#092f1a]">
                <Link href="/admin/produits">
                  <Plus /> Ajouter un produit
                </Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href="/admin/stocks">
                  <Package /> Gérer le stock
                </Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href="/admin/depenses">
                  <Receipt /> Nouvelle dépense
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="mb-8 grid grid-cols-1 gap-5 xl:grid-cols-2">
          <article className="min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-bold text-gray-900">Performance de la semaine</h2>
                <p className="mt-1 text-sm text-gray-500">Chiffre d'affaires et dépenses par jour</p>
              </div>
              <Badge variant="secondary" className="bg-emerald-50 text-emerald-800">Cette semaine</Badge>
            </div>
            <div className="h-[270px] w-full sm:h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyPerformance} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0C3D21" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#0C3D21" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="#E5E7EB" strokeDasharray="4 4" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#64748B", fontSize: 12 }} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748B", fontSize: 11 }}
                    tickFormatter={(value: number) => `${value / 1000}k`}
                    width={44}
                  />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, borderColor: "#E2E8F0", boxShadow: "0 8px 24px rgba(15, 23, 42, .08)" }}
                    formatter={(value, name) => [
                      `${Number(value).toLocaleString("fr-FR")} FCFA`,
                      name === "revenue" ? "Chiffre d'affaires" : "Dépenses",
                    ]}
                  />
                  <Legend
                    iconType="circle"
                    iconSize={8}
                    formatter={(value) => value === "revenue" ? "Chiffre d'affaires" : "Dépenses"}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#0C3D21"
                    strokeWidth={3}
                    fill="url(#revenueFill)"
                    activeDot={{ r: 5, strokeWidth: 0 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="expenses"
                    stroke="#E9A23B"
                    strokeWidth={2}
                    fill="transparent"
                    activeDot={{ r: 4, strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </article>

          <article className="min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-bold text-gray-900">Produits les plus vendus</h2>
                <p className="mt-1 text-sm text-gray-500">Top 5 de la période</p>
              </div>
              <Button asChild size="sm" variant="ghost" className="text-[#0C3D21]">
                <Link href="/admin/rapports">Voir le rapport <ArrowUpRight /></Link>
              </Button>
            </div>
            <div className="h-[270px] w-full sm:h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={bestSellingDashboardProducts}
                  layout="vertical"
                  margin={{ top: 4, right: 12, left: 0, bottom: 4 }}
                >
                  <CartesianGrid horizontal={false} stroke="#E5E7EB" strokeDasharray="4 4" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: "#64748B", fontSize: 11 }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#475569", fontSize: 11 }}
                    width={108}
                  />
                  <Tooltip
                    cursor={{ fill: "#F1F5F9" }}
                    contentStyle={{ borderRadius: 12, borderColor: "#E2E8F0", boxShadow: "0 8px 24px rgba(15, 23, 42, .08)" }}
                    formatter={(value) => [`${value} ventes`, "Ventes"]}
                  />
                  <Bar dataKey="sales" fill="#0C3D21" radius={[0, 6, 6, 0]} barSize={18} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </article>
        </section>

        <section className="mb-8">
          <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">Vue d’ensemble</h2>
              <p className="mt-1 text-sm text-gray-500">
                Un aperçu rapide de vos produits, stocks, dépenses et rapports.
              </p>
            </div>
            <Badge variant="outline" className="w-fit border-gray-200 bg-white text-gray-600">
              4 sections
            </Badge>
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <DashboardSectionTable
              title="Produits"
              href="/admin/produits"
              icon={Utensils}
              rows={productRows}
              getKey={(row) => String(row.id)}
              columns={[
                {
                  label: "Produit",
                  render: (row) => (
                    <div className="space-y-1">
                      <p className="font-semibold text-gray-900">{row.name}</p>
                      <StatusBadge status={row.status} />
                    </div>
                  ),
                },
                {
                  label: "Catégorie",
                  render: (row) => (
                    <Badge variant="outline" className="border-transparent bg-slate-100 text-slate-700">
                      {row.category}
                    </Badge>
                  ),
                },
                { label: "Prix", className: "text-right", render: (row) => <span className="font-semibold tabular-nums">{row.price}</span> },
              ]}
            />
            <DashboardSectionTable
              title="Stocks"
              href="/admin/stocks"
              icon={Box}
              rows={stockRows}
              getKey={(row) => String(row.id)}
              columns={[
                { label: "Ingrédient", render: (row) => <span className="font-semibold text-gray-900">{row.name}</span> },
                { label: "Quantité", render: (row) => row.quantity },
                { label: "État", render: (row) => <StatusBadge status={row.status} /> },
              ]}
            />
            <DashboardSectionTable
              title="Dépenses"
              href="/admin/depenses"
              icon={Receipt}
              rows={expenseRows}
              getKey={(row) => String(row.id)}
              columns={[
                {
                  label: "Dépense",
                  render: (row) => (
                    <div>
                      <p className="font-semibold text-gray-900">{row.label}</p>
                      <p className="text-xs text-gray-500">{row.category}</p>
                    </div>
                  ),
                },
                { label: "Date", render: (row) => row.date },
                { label: "Montant", className: "text-right", render: (row) => <span className="font-semibold tabular-nums">{row.amount}</span> },
              ]}
            />
            <DashboardSectionTable
              title="Rapports & statistiques"
              href="/admin/rapports"
              icon={BarChart3}
              rows={reportRows}
              getKey={(row) => row.id}
              columns={[
                { label: "Rapport", render: (row) => <span className="font-semibold text-gray-900">{row.name}</span> },
                { label: "Description", render: (row) => <span className="block max-w-[190px] whitespace-normal text-gray-600">{row.description}</span> },
              ]}
            />
          </div>
        </section>

      </main>
    </div>
  );
}

// --- SOUS-COMPOSANTS POUR ALLÉGER LE CODE ---

function KpiCard({
  title,
  value,
  trend,
  trendUp,
  icon,
  iconBg,
}: {
  title: string;
  value: string;
  trend: string;
  trendUp: boolean;
  icon: ReactNode;
  iconBg: string;
}) {
  return (
    <article className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className={`${iconBg} rounded-xl p-3`}>
          {icon}
        </div>
        <Badge
          variant="outline"
          className={`gap-1 border-transparent px-2.5 py-1 text-xs font-semibold ${
            trendUp ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
          }`}
        >
          {trendUp ? <TrendingUp /> : <TrendingDown />}
          {trend}
        </Badge>
      </div>
      <div className="mt-5">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className="mt-1 text-2xl font-bold tracking-tight text-gray-900">{value}</p>
      </div>
    </article>
  );
}

function StatusBadge({ status }: { status: string }) {
  const statusColor =
    status === "Rupture" || status === "Suspendu"
      ? "bg-red-50 text-red-700"
      : status === "Stock faible" || status === "En cours"
        ? "bg-amber-50 text-amber-700"
        : "bg-green-50 text-green-700";

  return (
    <Badge variant="outline" className={`border-transparent px-2.5 py-1 text-[11px] font-semibold ${statusColor}`}>
      {status}
    </Badge>
  );
}

type DashboardColumn<T> = {
  label: string;
  className?: string;
  render: (row: T) => ReactNode;
};

function DashboardSectionTable<T>({
  title,
  href,
  icon: Icon,
  rows,
  getKey,
  columns,
}: {
  title: string;
  href: string;
  icon: LucideIcon;
  rows: readonly T[];
  getKey: (row: T) => string;
  columns: DashboardColumn<T>[];
}) {
  const visibleRows = rows.slice(0, 3);

  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-4 py-4 sm:px-5">
        <h4 className="flex min-w-0 items-center gap-2.5 text-sm font-bold text-gray-900 sm:text-base">
          <span className="shrink-0 rounded-lg bg-[#E8F5E9] p-2 text-[#0C3D21]">
            <Icon size={18} />
          </span>
          <span className="truncate">{title}</span>
        </h4>
        <div className="flex shrink-0 items-center gap-1">
          <Badge variant="secondary" className="hidden bg-slate-100 text-slate-600 sm:inline-flex">
            {visibleRows.length} éléments
          </Badge>
          <Button
            asChild
            size="sm"
            variant="ghost"
            className="h-8 px-2 text-[#0C3D21] hover:bg-[#E8F5E9] hover:text-[#0C3D21]"
          >
            <Link href={href} aria-label={`Voir toute la section ${title}`}>
              Voir tout <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </div>
      <Table>
        <TableHeader className="bg-gray-50/80 [&_tr]:border-0">
          <TableRow className="border-0">
            {columns.map((column) => (
              <TableHead
                key={column.label}
                className={`h-10 px-4 text-[11px] font-semibold uppercase tracking-wide text-gray-500 ${column.className ?? ""}`}
              >
                {column.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {visibleRows.length > 0 ? (
            visibleRows.map((row) => (
              <TableRow
                key={getKey(row)}
                className="border-0 even:bg-gray-50/60 hover:bg-emerald-50/60"
              >
                {columns.map((column) => (
                  <TableCell
                    key={column.label}
                    className={`px-4 py-3 ${column.className ?? ""}`}
                  >
                    {column.render(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow className="border-0">
              <TableCell colSpan={columns.length} className="h-20 text-center text-gray-500">
                Aucun élément à afficher.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </section>
  );
}