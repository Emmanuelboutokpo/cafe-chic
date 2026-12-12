"use client";

import { useState } from "react";
import {
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  LayoutGrid,
  List,
  Plus,
  UserRound,
  Users,
  Utensils,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type TableStatus = "Libre" | "Occupée" | "En attente";
type TableCategory = "Ordinaire" | "VIP";
type TableData = {
  id: string;
  capacity: number;
  status: TableStatus;
  category: TableCategory;
  time?: string;
  amount?: number;
};

const initialTables: TableData[] = [
  { id: "Table 01", capacity: 2, status: "Libre", category: "Ordinaire" },
  { id: "Table 02", capacity: 4, status: "Occupée", category: "VIP", time: "Il y a 45 min", amount: 12500 },
  { id: "Table 03", capacity: 2, status: "En attente", category: "Ordinaire", time: "Il y a 1h", amount: 8000 },
  { id: "Table 04", capacity: 6, status: "Occupée", category: "Ordinaire", time: "Il y a 15 min", amount: 24000 },
  { id: "Table 05", capacity: 4, status: "Libre", category: "VIP" },
  { id: "Table 06", capacity: 2, status: "Libre", category: "Ordinaire" },
  { id: "Table 07", capacity: 4, status: "Occupée", category: "Ordinaire", time: "Il y a 5 min", amount: 3500 },
  { id: "Table 08", capacity: 8, status: "En attente", category: "VIP", time: "Il y a 2h", amount: 45000 },
  { id: "Table 09", capacity: 2, status: "Libre", category: "Ordinaire" },
  { id: "Table 10", capacity: 4, status: "Libre", category: "Ordinaire" },
  { id: "Table 11", capacity: 2, status: "Occupée", category: "Ordinaire", time: "Il y a 20 min", amount: 6000 },
  { id: "Table 12", capacity: 4, status: "Occupée", category: "VIP", time: "Il y a 1 min", amount: 9000 },
];

const formatPrice = (price: number) => `${price.toLocaleString("fr-FR")} FCFA`;
const TABLES_PER_PAGE = 4;
const statusStyles: Record<TableStatus, { badge: string; dot: string; accent: string }> = {
  Libre: {
    badge: "bg-emerald-50 text-emerald-800",
    dot: "bg-emerald-500",
    accent: "border-l-emerald-500",
  },
  Occupée: {
    badge: "bg-rose-50 text-rose-800",
    dot: "bg-rose-500",
    accent: "border-l-rose-500",
  },
  "En attente": {
    badge: "bg-amber-50 text-amber-800",
    dot: "bg-amber-500",
    accent: "border-l-amber-500",
  },
};

const statusFilters: { label: string; value: "Toutes" | TableStatus }[] = [
  { label: "Toutes les tables", value: "Toutes" },
  { label: "Libres", value: "Libre" },
  { label: "Occupées", value: "Occupée" },
  { label: "En attente", value: "En attente" },
];
const categoryFilters: { label: string; value: "Toutes" | TableCategory }[] = [
  { label: "Tous types", value: "Toutes" },
  { label: "Ordinaire", value: "Ordinaire" },
  { label: "VIP", value: "VIP" },
];

export default function TablesDashboard() {
  const [activeTab, setActiveTab] = useState<"Plan de salle" | "Liste">("Plan de salle");
  const [statusFilter, setStatusFilter] = useState<"Toutes" | TableStatus>("Toutes");
  const [categoryFilter, setCategoryFilter] = useState<"Toutes" | TableCategory>("Toutes");
  const [selectedTable, setSelectedTable] = useState<TableData | null>(initialTables[11]);
  const [currentPage, setCurrentPage] = useState(1);

  const matchesFilters = (
    table: TableData,
    status: "Toutes" | TableStatus,
    category: "Toutes" | TableCategory
  ) => (status === "Toutes" || table.status === status) &&
    (category === "Toutes" || table.category === category);
  const filteredTables = initialTables.filter((table) =>
    matchesFilters(table, statusFilter, categoryFilter)
  );
  const pageCount = Math.max(1, Math.ceil(filteredTables.length / TABLES_PER_PAGE));
  const paginatedTables = filteredTables.slice(
    (currentPage - 1) * TABLES_PER_PAGE,
    currentPage * TABLES_PER_PAGE
  );
  const firstVisibleTable = filteredTables.length === 0 ? 0 : (currentPage - 1) * TABLES_PER_PAGE + 1;
  const lastVisibleTable = Math.min(currentPage * TABLES_PER_PAGE, filteredTables.length);
  const statusCounts = {
    Toutes: initialTables.length,
    Libre: initialTables.filter((table) => table.status === "Libre").length,
    Occupée: initialTables.filter((table) => table.status === "Occupée").length,
    "En attente": initialTables.filter((table) => table.status === "En attente").length,
  };
  const categoryCounts = {
    Toutes: initialTables.length,
    Ordinaire: initialTables.filter((table) => table.category === "Ordinaire").length,
    VIP: initialTables.filter((table) => table.category === "VIP").length,
  };

  const selectStatus = (status: "Toutes" | TableStatus) => {
    setStatusFilter(status);
    setCurrentPage(1);
    if (!selectedTable || !matchesFilters(selectedTable, status, categoryFilter)) {
      setSelectedTable(initialTables.find((table) => matchesFilters(table, status, categoryFilter)) ?? null);
    }
  };

  const selectCategory = (category: "Toutes" | TableCategory) => {
    setCategoryFilter(category);
    setCurrentPage(1);
    if (!selectedTable || !matchesFilters(selectedTable, statusFilter, category)) {
      setSelectedTable(initialTables.find((table) => matchesFilters(table, statusFilter, category)) ?? null);
    }
  };

  const handleStatusChange = (value: string) => {
    const selectedStatus = statusFilters.find((filter) => filter.value === value)?.value;
    if (selectedStatus) selectStatus(selectedStatus);
  };

  const handleCategoryChange = (value: string) => {
    const selectedCategory = categoryFilters.find((filter) => filter.value === value)?.value;
    if (selectedCategory) selectCategory(selectedCategory);
  };

  const selectTable = (table: TableData) => setSelectedTable(table);

  return (
    <main className="min-h-dvh min-w-0 flex-1 bg-[#FAF1E4] px-5 py-6 text-[#1A241E] md:px-7 xl:px-8">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-5">
          <div className="flex min-w-[260px] items-center gap-4">
            <div className="rounded-2xl bg-[#0C3D21] p-3.5 text-white shadow-sm">
              <Utensils size={25} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A36D13]">Espace service</p>
              <h1 className="mt-1 font-serif text-3xl font-bold text-[#0C3D21]">Plan de salle</h1>
              <p className="mt-0.5 text-sm text-[#766F65]">Suivez l’occupation et l’activité de vos tables.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              aria-label="Notifications"
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E8DCCB] bg-white text-[#526056] shadow-sm transition-colors hover:text-[#0C3D21]"
            >
              <Bell size={20} />
              <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full border-2 border-white bg-rose-500" />
            </button>
            <div className="flex items-center gap-2.5 rounded-full border border-[#E8DCCB] bg-white py-1.5 pl-1.5 pr-4 shadow-sm">
              <img
                src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop"
                alt=""
                className="h-9 w-9 rounded-full object-cover"
              />
              <div className="leading-tight">
                <p className="text-sm font-bold text-[#26342B]">Koffi A.</p>
                <p className="text-[11px] text-[#766F65]">Serveur</p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-full bg-[#0C3D21] px-4 py-3 text-sm font-semibold text-white shadow-sm">
              <CalendarDays size={16} className="text-[#F3C766]" />
              Lun. 08 Déc. 2026
            </div>
          </div>
        </header>

        <section aria-label="État des tables" className="grid gap-3 sm:grid-cols-3">
          {([
            { status: "Libre", title: "Tables libres", caption: "Prêtes à accueillir", icon: CheckCircle2 },
            { status: "Occupée", title: "Tables occupées", caption: "Service en cours", icon: Users },
            { status: "En attente", title: "En attente", caption: "Paiement à vérifier", icon: Clock },
          ] as const).map(({ status, title, caption, icon: Icon }) => (
            <div
              key={status}
              className="flex items-center justify-between rounded-2xl border border-[#E8DCCB] bg-white px-5 py-4 text-left shadow-sm"
            >
              <span className="flex items-center gap-3">
                <span className={`rounded-xl p-2.5 ${statusStyles[status].badge}`}>
                  <Icon size={20} />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-[#526056]">{title}</span>
                  <span className="mt-0.5 block text-xs text-[#8A8277]">{caption}</span>
                </span>
              </span>
              <span className="font-serif text-3xl font-bold text-[#0C3D21]">{statusCounts[status]}</span>
            </div>
          ))}
        </section>

        <section className="flex flex-wrap items-end justify-between gap-4">
          <div className="inline-flex rounded-xl border border-[#E8DCCB] bg-white p-1 shadow-sm" role="group" aria-label="Mode d’affichage">
            {([
              { label: "Plan de salle", icon: LayoutGrid },
              { label: "Liste", icon: List },
            ] as const).map(({ label, icon: Icon }) => (
              <button
                key={label}
                type="button"
                onClick={() => setActiveTab(label)}
                aria-pressed={activeTab === label}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
                  activeTab === label
                    ? "bg-[#0C3D21] text-white shadow-sm"
                    : "text-[#68736A] hover:bg-[#F7F3EC] hover:text-[#0C3D21]"
                }`}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="grid gap-1.5">
              <label htmlFor="table-status-filter" className="text-xs font-semibold text-[#766F65]">État des tables</label>
              <Select value={statusFilter} onValueChange={handleStatusChange}>
                <SelectTrigger id="table-status-filter" className="h-10 w-[210px] rounded-xl border-[#E8DCCB] bg-white text-[#26342B]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-[#E8DCCB] bg-white">
                  {statusFilters.map(({ label, value }) => (
                    <SelectItem key={value} value={value}>
                      {label} ({statusCounts[value]})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <label htmlFor="table-category-filter" className="text-xs font-semibold text-[#766F65]">Catégorie</label>
              <Select value={categoryFilter} onValueChange={handleCategoryChange}>
                <SelectTrigger id="table-category-filter" className="h-10 w-[180px] rounded-xl border-[#E8DCCB] bg-white text-[#26342B]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-[#E8DCCB] bg-white">
                  {categoryFilters.map(({ label, value }) => (
                    <SelectItem key={value} value={value}>
                      {label} ({categoryCounts[value]})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-5 xl:flex-row">
     
          <div className="order-2 min-w-0 flex-1 xl:order-1">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold text-[#26342B]">
                  {activeTab === "Plan de salle" ? "Vue d’ensemble" : "Toutes les tables"}
                </h2>
                <p className="mt-0.5 text-xs text-[#81796E]">
                  {filteredTables.length} table{filteredTables.length === 1 ? "" : "s"} affichée{filteredTables.length === 1 ? "" : "s"}
                </p>
              </div>
              <span className="hidden items-center gap-2 text-xs font-medium text-[#81796E] sm:inline-flex">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> État actualisé
              </span>
            </div>

            {activeTab === "Plan de salle" ? (
              <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
                {paginatedTables.map((table) => {
                  const isSelected = selectedTable?.id === table.id;
                  return (
                    <button
                      key={table.id}
                      type="button"
                      onClick={() => selectTable(table)}
                      aria-pressed={isSelected}
                      className={`min-h-[168px] rounded-2xl border border-l-4 bg-white p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C3D21] ${
                        statusStyles[table.status].accent
                      } ${
                        isSelected
                          ? "border-[#E69E24] ring-2 ring-[#E69E24]/25"
                          : "border-y-[#E8DCCB] border-r-[#E8DCCB]"
                      }`}
                    >
                      <span className="flex items-start justify-between gap-3">
                        <span>
                          <span className="block font-serif text-xl font-bold text-[#0C3D21]">{table.id}</span>
                          <span className="mt-1.5 flex items-center gap-2 text-xs font-medium text-[#7C756B]">
                            <span className="flex items-center gap-1"><Users size={14} /> {table.capacity} places</span>
                            <span className={table.category === "VIP" ? "font-bold text-[#A36D13]" : "text-[#81796E]"}>
                              · {table.category}
                            </span>
                          </span>
                        </span>
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyles[table.status].badge}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${statusStyles[table.status].dot}`} />
                          {table.status}
                        </span>
                      </span>
                      <span className="mt-5 flex items-end justify-between border-t border-[#F1ECE5] pt-3">
                        {table.status === "Libre" ? (
                          <span className="text-sm font-medium text-[#68736A]">Prête à accueillir</span>
                        ) : (
                          <>
                            <span className="flex items-center gap-1 text-xs text-[#81796E]">
                              <Clock size={13} /> {table.time}
                            </span>
                            <span className="text-sm font-bold text-[#0C3D21]">{formatPrice(table.amount ?? 0)}</span>
                          </>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-[#E8DCCB] bg-white shadow-sm">
                <Table className="min-w-[720px] border-separate border-spacing-0">
                  <TableHeader className="bg-[#FAF6F0] [&_tr]:!border-0">
                    <TableRow className="!border-0 bg-[#FAF6F0] hover:bg-[#FAF6F0]">
                      <TableHead className="pl-5 text-[11px] font-semibold uppercase tracking-wide text-[#746C60]">Table</TableHead>
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wide text-[#746C60]">Catégorie</TableHead>
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wide text-[#746C60]">Capacité</TableHead>
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wide text-[#746C60]">Statut</TableHead>
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wide text-[#746C60]">Durée</TableHead>
                      <TableHead className="pr-5 text-right text-[11px] font-semibold uppercase tracking-wide text-[#746C60]">Montant</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedTables.map((table) => (
                      <TableRow
                        key={table.id}
                        tabIndex={0}
                        aria-selected={selectedTable?.id === table.id}
                        onClick={() => selectTable(table)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            selectTable(table);
                          }
                        }}
                        className={`!border-0 cursor-pointer focus-visible:outline focus-visible:outline-inset focus-visible:outline-[#0C3D21] ${
                          selectedTable?.id === table.id
                            ? "bg-[#FFF8E8]"
                            : "odd:bg-white even:bg-[#FCFAF7] hover:bg-[#FFF8E8]"
                        }`}
                      >
                        <TableCell className="py-4 pl-5 font-semibold text-[#0C3D21]">{table.id}</TableCell>
                        <TableCell className={`py-4 font-semibold ${table.category === "VIP" ? "text-[#A36D13]" : "text-gray-600"}`}>
                          {table.category}
                        </TableCell>
                        <TableCell className="py-4 text-gray-600">{table.capacity} places</TableCell>
                        <TableCell className="py-4">
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[table.status].badge}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${statusStyles[table.status].dot}`} />
                            {table.status}
                          </span>
                        </TableCell>
                        <TableCell className="py-4 text-gray-600">{table.time ?? "—"}</TableCell>
                        <TableCell className="py-4 pr-5 text-right font-semibold text-[#0C3D21]">
                          {table.amount ? formatPrice(table.amount) : "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8DCCB] bg-white px-4 py-3">
              <p className="text-xs text-[#766F65]">
                {firstVisibleTable}–{lastVisibleTable} sur {filteredTables.length} table{filteredTables.length === 1 ? "" : "s"}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Page précédente"
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  disabled={currentPage === 1}
                  className="inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm font-medium text-[#526056] transition-colors hover:bg-[#F3EFE8] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Précédent
                </button>
                <span className="rounded-lg bg-[#F3EFE8] px-3 py-2 text-sm font-semibold text-[#0C3D21]" aria-live="polite">
                  {currentPage} / {pageCount}
                </span>
                <button
                  type="button"
                  aria-label="Page suivante"
                  onClick={() => setCurrentPage((page) => Math.min(pageCount, page + 1))}
                  disabled={currentPage === pageCount}
                  className="inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm font-medium text-[#526056] transition-colors hover:bg-[#F3EFE8] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Suivant
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
