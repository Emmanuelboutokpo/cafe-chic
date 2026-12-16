"use client";

import React, { useMemo, useState, type FormEvent } from "react";
import {
  Home, Utensils, Box, BookOpen, Truck, Receipt, Users, BarChart3,
  Settings, Bell, Calendar, ChevronDown, Crown, Search, Plus,
  Pencil, Trash2, TrendingUp, History, Tag, ShoppingCart,
  Flame, SprayCan, Wrench, Zap, FileDown, Layers, CheckCircle2, MoreHorizontal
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
import { expenseCategories, paymentModes } from "@/data/common.data";
import type { Expense as CafeExpense } from "@/types/cafe";

type Expense = {
  id: CafeExpense["id"];
  date: CafeExpense["date"];
  label: CafeExpense["label"];
  category: CafeExpense["category"];
  categoryColor: string;
  icon: LucideIcon;
  iconColor: string;
  amount: CafeExpense["amount"];
  mode: CafeExpense["mode"];
  modeColor: string;
};

type ExpenseForm = Pick<Expense, "date" | "label" | "category" | "mode"> & { amount: string };

const expenseAppearance: Record<string, Pick<Expense, "categoryColor" | "icon" | "iconColor">> = {
  Approvisionnement: { categoryColor: "bg-orange-50 text-orange-800", icon: ShoppingCart, iconColor: "text-orange-700" },
  Énergie: { categoryColor: "bg-rose-50 text-rose-800", icon: Flame, iconColor: "text-rose-700" },
  Entretien: { categoryColor: "bg-blue-50 text-blue-800", icon: SprayCan, iconColor: "text-blue-700" },
  Transport: { categoryColor: "bg-amber-50 text-amber-800", icon: Truck, iconColor: "text-amber-700" },
  Maintenance: { categoryColor: "bg-red-50 text-red-800", icon: Wrench, iconColor: "text-red-700" },
};
const emptyExpenseForm: ExpenseForm = {
  date: getLocalDateInputValue(),
  label: "",
  category: "Approvisionnement",
  amount: "",
  mode: "Cash",
};

function getLocalDateInputValue(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatExpenseDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric" })
    .format(new Date(`${value}T00:00:00`));
}

function formatCurrency(value: number) {
  return `${value.toLocaleString("fr-FR")} FCFA`;
}

function csvCell(value: string | number) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

export default function AdminDepensesPage() {
  const cafeExpenses = useCafeStore((state) => state.expenses);
  const setCafeExpenses = useCafeStore((state) => state.setExpenses);
  const expenses: Expense[] = cafeExpenses.map((expense) => ({
    ...expense,
    ...(expenseAppearance[expense.category] ?? expenseAppearance.Approvisionnement),
    modeColor: expense.mode === "Cash" ? "bg-emerald-50 text-emerald-800" : "bg-violet-50 text-violet-800",
  }));
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [periodFilter, setPeriodFilter] = useState("month");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [expenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);
  const [expenseForm, setExpenseForm] = useState<ExpenseForm>(emptyExpenseForm);

  const currentMonth = getLocalDateInputValue().slice(0, 7);
  const filteredExpenses = useMemo(() => expenses
    .filter((expense) => {
      const matchesSearch = `${expense.label} ${expense.category}`.toLowerCase().includes(search.trim().toLowerCase());
      const matchesCategory = categoryFilter === "all" || expense.category === categoryFilter;
      const matchesPeriod = periodFilter === "all" || expense.date.startsWith(currentMonth);
      return matchesSearch && matchesCategory && matchesPeriod;
    })
    .sort((a, b) => b.date.localeCompare(a.date)), [categoryFilter, currentMonth, expenses, periodFilter, search]);
  const totalPages = Math.max(1, Math.ceil(filteredExpenses.length / pageSize));
  const page = Math.min(currentPage, totalPages);
  const pageExpenses = filteredExpenses.slice((page - 1) * pageSize, page * pageSize);
  const totalExpenseAmount = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const highestExpense = Math.max(0, ...expenses.map((expense) => expense.amount));
  const averageExpense = expenses.length ? Math.round(totalExpenseAmount / expenses.length) : 0;
  const recentExpenses = [...expenses].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);

  const openExpenseDialog = (expense?: Expense) => {
    setEditingExpense(expense ?? null);
    setExpenseForm(expense
      ? {
          date: expense.date,
          label: expense.label,
          category: expense.category,
          amount: String(expense.amount),
          mode: expense.mode,
        }
      : { ...emptyExpenseForm, date: getLocalDateInputValue() });
    setExpenseDialogOpen(true);
  };

  const saveExpense = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const amount = Number(expenseForm.amount);
    const expenseValues = {
      date: expenseForm.date,
      label: expenseForm.label.trim(),
      category: expenseForm.category,
      amount,
      mode: expenseForm.mode,
    };

    if (editingExpense) {
      setCafeExpenses((current) => current.map((expense) =>
        expense.id === editingExpense.id ? { ...expense, ...expenseValues } : expense
      ));
    } else {
      const newExpense = { id: Math.max(0, ...expenses.map((expense) => expense.id)) + 1, ...expenseValues };
      setCafeExpenses((current) => [...current, newExpense]);
    }

    setExpenseDialogOpen(false);
    setEditingExpense(null);
    setCurrentPage(1);
  };

  const deleteExpense = () => {
    if (!deletingExpense) return;
    setCafeExpenses((current) => current.filter((expense) => expense.id !== deletingExpense.id));
    setDeletingExpense(null);
  };

  const exportExpenses = () => {
    const rows = [
      ["Date", "Libellé", "Catégorie", "Montant", "Mode de paiement"],
      ...filteredExpenses.map((expense) => [
        formatExpenseDate(expense.date),
        expense.label,
        expense.category,
        formatCurrency(expense.amount),
        expense.mode,
      ]),
    ];
    const csv = `\uFEFF${rows.map((row) => row.map(csvCell).join(";")).join("\n")}`;
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "depenses.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="min-h-screen w-full min-w-0 bg-[#FCF8F2] flex font-body text-[#1A241E] antialiased">
      
      <AdminSidebar activePage="depenses" />

      {/* ================= CONTENU PRINCIPAL ================= */}
      <main className="min-w-0 flex-1 overflow-y-auto min-h-screen p-4 pt-20 sm:px-6 md:pt-8 xl:p-8">
        
        {/* Header Top */}
        <header className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="p-2.5 bg-[#0C3D21] rounded-xl text-white mt-1 shadow-sm">
              <Receipt size={24} />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">Gestion des dépenses</h1>
              <p className="text-gray-500 mt-0.5 text-sm">Enregistrez et suivez toutes les dépenses de votre restaurant.</p>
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
          <ExpenseKpiCard 
            title="Total des dépenses" 
            value={formatCurrency(totalExpenseAmount)} 
            trend="+5,2 % vs mois dernier" 
            trendUp={true}
            icon={<Layers size={22} className="text-[#0C3D21]" />}
            bgColor="bg-[#F0F9F4]"
            iconBg="bg-[#D1F2DF]"
          />
          <ExpenseKpiCard 
            title="Nombre de dépenses" 
            value={String(expenses.length)} 
            icon={<Calendar size={22} className="text-[#B45309]" />}
            bgColor="bg-[#FFFBF0]"
            iconBg="bg-[#FCE9BC]"
          />
          <ExpenseKpiCard 
            title="Dépense la plus élevée" 
            value={formatCurrency(highestExpense)} 
            subtitle={expenses.find((expense) => expense.amount === highestExpense)?.label ?? "Aucune dépense"}
            icon={<TrendingUp size={22} className="text-[#B91C1C]" />}
            bgColor="bg-[#FFF5F5]"
            iconBg="bg-[#FED7D7]"
          />
          <ExpenseKpiCard 
            title="Dépense moyenne" 
            value={formatCurrency(averageExpense)} 
            icon={<Tag size={22} className="text-[#0C3D21]" />}
            bgColor="bg-[#F0F9F4]"
            iconBg="bg-[#D1F2DF]"
          />
        </div>

        {/* 2. LAYOUT PRINCIPAL */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6 items-start">
          
          {/* Colonne Gauche (2/3) : Tableau */}
          <div className="xl:col-span-2 space-y-6">
            
            {/* Liste des dépenses */}
            <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-sm border border-gray-100">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="font-bold text-lg text-gray-900 flex items-center gap-2">
                  <Receipt size={20} className="text-[#0C3D21]" /> Liste des dépenses
                </h3>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="outline" onClick={exportExpenses} className="h-9 border-gray-200 bg-white text-gray-700">
                    <FileDown size={15} /> Exporter CSV
                  </Button>
                  <Button type="button" onClick={() => openExpenseDialog()} className="h-9 bg-[#0C3D21] text-xs font-bold text-white hover:bg-[#072B17]">
                    <Plus size={14} /> Nouvelle dépense
                  </Button>
                </div>
              </div>

              {/* Filtres */}
              <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                  <Input 
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Rechercher une dépense..." 
                    aria-label="Rechercher une dépense"
                    className="h-10 border-gray-200 bg-gray-50 pl-9 text-sm focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30"
                  />
                </div>
                <Select value={categoryFilter} onValueChange={(value) => { setCategoryFilter(value); setCurrentPage(1); }}>
                  <SelectTrigger className="h-10 bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30">
                    <SelectValue placeholder="Toutes les catégories" />
                  </SelectTrigger>
                  <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
                    <SelectItem value="all">Toutes les catégories</SelectItem>
                    {expenseCategories.map((category) => <SelectItem key={category} value={category}>{category}</SelectItem>)}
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

              <div className="space-y-3 md:hidden">
                {pageExpenses.length ? pageExpenses.map((expense) => {
                  const Icon = expense.icon;
                  return (
                    <article key={expense.id} className="rounded-2xl border border-gray-100 p-3">
                      <div className="flex items-start gap-3">
                        <span className={`rounded-xl p-2 ${expense.categoryColor}`}><Icon size={16} className={expense.iconColor} /></span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-gray-900">{expense.label}</p>
                          <p className="mt-1 text-xs text-gray-500">{formatExpenseDate(expense.date)}</p>
                        </div>
                        <ExpenseActions
                          expense={expense}
                          onEdit={() => openExpenseDialog(expense)}
                          onDelete={() => setDeletingExpense(expense)}
                        />
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <Badge variant="outline" className={`border-transparent ${expense.categoryColor}`}>{expense.category}</Badge>
                        <span className="font-bold tabular-nums text-gray-900">{formatCurrency(expense.amount)}</span>
                      </div>
                      <p className="mt-2 text-xs text-gray-500">{expense.mode}</p>
                    </article>
                  );
                }) : <p className="rounded-2xl bg-gray-50 p-8 text-center text-sm text-gray-500">Aucune dépense ne correspond aux filtres.</p>}
              </div>

              <div className="hidden overflow-x-auto rounded-2xl border border-gray-100 md:block">
                <Table className="min-w-[720px]">
                  <TableHeader className="bg-gray-50/80 [&_tr]:border-0">
                    <TableRow className="border-0 text-[11px] font-bold uppercase tracking-wide text-gray-500">
                      <TableHead className="px-3">Date</TableHead>
                      <TableHead className="px-3">Libellé</TableHead>
                      <TableHead className="px-3">Catégorie</TableHead>
                      <TableHead className="px-3 text-right">Montant</TableHead>
                      <TableHead className="px-3 text-center">Mode</TableHead>
                      <TableHead className="px-3 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pageExpenses.length ? pageExpenses.map((expense) => {
                      const Icon = expense.icon;
                      return (
                        <TableRow key={expense.id} className="border-0 even:bg-gray-50/50 hover:bg-emerald-50/50">
                          <TableCell className="whitespace-nowrap px-3 text-gray-500">{formatExpenseDate(expense.date)}</TableCell>
                          <TableCell className="px-3 font-semibold text-gray-900">{expense.label}</TableCell>
                          <TableCell className="px-3">
                            <Badge variant="outline" className={`gap-1 border-transparent ${expense.categoryColor}`}>
                              <Icon size={12} className={expense.iconColor} /> {expense.category}
                            </Badge>
                          </TableCell>
                          <TableCell className="px-3 text-right font-semibold tabular-nums text-gray-900">{formatCurrency(expense.amount)}</TableCell>
                          <TableCell className="px-3 text-center">
                            <Badge variant="outline" className={`border-transparent ${expense.modeColor}`}>{expense.mode}</Badge>
                          </TableCell>
                          <TableCell className="px-3 text-right">
                            <ExpenseActions
                              expense={expense}
                              onEdit={() => openExpenseDialog(expense)}
                              onDelete={() => setDeletingExpense(expense)}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    }) : (
                      <TableRow className="border-0">
                        <TableCell colSpan={6} className="h-28 text-center text-sm text-gray-500">Aucune dépense ne correspond aux filtres.</TableCell>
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
                    <SelectTrigger className="h-8 w-[78px] bg-white"><SelectValue /></SelectTrigger>
                    <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
                      {[5, 10, 20].map((size) => <SelectItem key={size} value={String(size)}>{size}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <span>sur {filteredExpenses.length}</span>
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="text-gray-500">{filteredExpenses.length === 0 ? 0 : (page - 1) * pageSize + 1}–{Math.min(page * pageSize, filteredExpenses.length)} sur {filteredExpenses.length}</span>
                  <div className="flex gap-2">
                    <Button type="button" size="sm" variant="outline" disabled={page <= 1} onClick={() => setCurrentPage(page - 1)}>Précédent</Button>
                    <Button type="button" size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setCurrentPage(page + 1)}>Suivant</Button>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Colonne Droite (1/3) : Dernières dépenses */}
          <div className="space-y-6">
            
            {/* Dernières dépenses */}
            <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
              <h3 className="font-bold text-base text-gray-900 flex items-center gap-2 mb-4">
                <History size={18} className="text-[#0C3D21]" /> Dernières dépenses
              </h3>
              <div className="space-y-3">
                {recentExpenses.map((exp) => {
                  const Icon = exp.icon;
                  return (
                    <div key={exp.id} className="flex items-center justify-between p-1.5">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl ${exp.categoryColor}`}>
                          <Icon size={16} className={exp.iconColor} />
                        </div>
                        <div>
                          <p className="font-bold text-xs text-gray-900">{exp.label}</p>
                          <p className="text-[10px] text-gray-500">{formatExpenseDate(exp.date)}</p>
                        </div>
                      </div>
                      <span className="font-bold text-xs text-[#0C3D21] tabular-nums">{formatCurrency(exp.amount)}</span>
                    </div>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategoryFilter("all");
                  setPeriodFilter("all");
                  setCurrentPage(1);
                }}
                className="w-full mt-3 pt-3 border-t border-gray-100 text-xs font-bold text-gray-600 flex justify-between items-center hover:text-[#0C3D21]"
              >
                Voir toutes les dépenses
                <ChevronDown size={14} className="-rotate-90" />
              </button>
            </div>

          </div>
        </div>

      </main>

      <AdminActionDialog
        action={editingExpense ? "edit" : "create"}
        open={expenseDialogOpen}
        onOpenChange={(open) => {
          setExpenseDialogOpen(open);
          if (!open) setEditingExpense(null);
        }}
        title={editingExpense ? "Modifier la dépense" : "Enregistrer une dépense"}
        description="Renseignez le montant, la catégorie et le mode de paiement."
        onSubmit={saveExpense}
        confirmLabel={editingExpense ? "Enregistrer les modifications" : "Enregistrer la dépense"}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-2 text-sm font-medium text-gray-700">
            Libellé
            <Input required value={expenseForm.label} onChange={(event) => setExpenseForm((current) => ({ ...current, label: event.target.value }))} className="bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30" />
          </label>
          <label className="space-y-2 text-sm font-medium text-gray-700">
            Date
            <Input type="date" required value={expenseForm.date} onChange={(event) => setExpenseForm((current) => ({ ...current, date: event.target.value }))} className="bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30" />
          </label>
          <label className="space-y-2 text-sm font-medium text-gray-700">
            Catégorie
            <Select value={expenseForm.category} onValueChange={(category) => setExpenseForm((current) => ({ ...current, category }))}>
              <SelectTrigger className="w-full bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30"><SelectValue /></SelectTrigger>
              <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
                {expenseCategories.map((category) => <SelectItem key={category} value={category}>{category}</SelectItem>)}
              </SelectContent>
            </Select>
          </label>
          <label className="space-y-2 text-sm font-medium text-gray-700">
            Montant (FCFA)
            <Input required type="number" min="0" step="1" value={expenseForm.amount} onChange={(event) => setExpenseForm((current) => ({ ...current, amount: event.target.value }))} className="bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30" />
          </label>
          <label className="space-y-2 text-sm font-medium text-gray-700 sm:col-span-2">
            Mode de paiement
            <Select value={expenseForm.mode} onValueChange={(value) => {
              const mode = paymentModes.find((item) => item === value);
              if (mode) setExpenseForm((current) => ({ ...current, mode }));
            }}>
              <SelectTrigger className="w-full bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30"><SelectValue /></SelectTrigger>
              <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
                {paymentModes.map((mode) => <SelectItem key={mode} value={mode}>{mode}</SelectItem>)}
              </SelectContent>
            </Select>
          </label>
        </div>
      </AdminActionDialog>

      <AdminActionDialog
        action="delete"
        open={deletingExpense !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingExpense(null);
        }}
        title="Supprimer cette dépense ?"
        description={deletingExpense
          ? `La dépense « ${deletingExpense.label} » de ${formatCurrency(deletingExpense.amount)} sera supprimée.`
          : "Cette dépense sera supprimée."}
        onConfirm={deleteExpense}
      />
    </div>
  );
}

function ExpenseActions({
  expense,
  onEdit,
  onDelete,
}: {
  expense: Expense;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={`Actions pour ${expense.label}`} className="text-gray-500 hover:bg-gray-100">
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44 border-gray-200 bg-white text-gray-900 shadow-xl">
        <DropdownMenuItem onSelect={onEdit} className="text-emerald-700 focus:bg-emerald-50 focus:text-emerald-800 [&_svg]:text-emerald-700">
          <Pencil /> Modifier
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={onDelete} className="text-red-600 focus:bg-red-50 focus:text-red-700 [&_svg]:text-red-600">
          <Trash2 /> Supprimer
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ExpenseKpiCard({ title, value, subtitle, trend, trendUp, icon, bgColor, iconBg }: any) {
  return (
    <div className={`${bgColor} rounded-2xl p-4 border border-white shadow-sm flex flex-col justify-between`}>
      <div className="flex justify-between items-start mb-1">
        <div className={`${iconBg} p-2 rounded-xl`}>
          {icon}
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-[10px] font-bold ${trendUp ? 'text-green-600' : 'text-red-500'}`}>
            <TrendingUp size={12} /> {trend}
          </div>
        )}
      </div>
      <div className="mt-1">
        <p className="text-xs font-semibold text-gray-600 mb-0.5">{title}</p>
        <p className="text-xl font-black text-gray-900">{value}</p>
        {subtitle && <p className="text-[10px] text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  );
}