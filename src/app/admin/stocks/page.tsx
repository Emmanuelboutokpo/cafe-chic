"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  AlertTriangle,
  Ban,
  Bell,
  CalendarDays,
  ClipboardCheck,
  Layers,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
  TrendingUp,
  Utensils,
  Box,
} from "lucide-react";
import { AdminActionDialog } from "@/components/admin/AdminActionDialog";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useCafeStore } from "@/store";
import { initialIngredients, ingredientUnits } from "@/data/common.data";
import type { DailyInventory, Ingredient } from "@/types/cafe";

type IngredientForm = {
  name: string;
  category: string;
  quantity: string;
  minStock: string;
  unit: string;
  value: string;
};

const categoryColors: Record<string, string> = {
  Viandes: "bg-rose-50 text-rose-700",
  Légumes: "bg-emerald-50 text-emerald-700",
  Céréales: "bg-amber-50 text-amber-700",
  Épicerie: "bg-violet-50 text-violet-700",
  Laitiers: "bg-blue-50 text-blue-700",
  Divers: "bg-slate-100 text-slate-700",
};

const defaultIngredientForm: IngredientForm = {
  name: "",
  category: "Légumes",
  quantity: "",
  minStock: "",
  unit: "kg",
  value: "",
};

const pageSizeOptions = [5, 10, 20];
const unitOptions = ingredientUnits;

function getLocalDateInputValue(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createDailyCountForm(items: Ingredient[]): Record<number, string> {
  return Object.fromEntries(items.map((ingredient) => [ingredient.id, String(ingredient.quantity)]));
}

function getIngredientStatus(ingredient: Ingredient) {
  if (ingredient.quantity <= 0) return "Rupture";
  if (ingredient.quantity <= ingredient.minStock) return "Stock faible";
  return "En stock";
}

function withCountedQuantity(ingredient: Ingredient, quantity: number): Ingredient {
  const value = ingredient.quantity > 0
    ? Math.round((ingredient.value / ingredient.quantity) * quantity)
    : ingredient.value;

  return { ...ingredient, quantity, value };
}

function formatCurrency(value: number) {
  return `${value.toLocaleString("fr-FR")} FCFA`;
}

function formatInventoryDate(value: string) {
  if (!value) return "";
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

export default function AdminStocksPage() {
  const ingredients = useCafeStore((state) => state.ingredients);
  const setIngredients = useCafeStore((state) => state.setIngredients);
  const hasShownStockAlert = useRef(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("name");
  const [pageSize, setPageSize] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);
  const [ingredientDialogOpen, setIngredientDialogOpen] = useState(false);
  const [editingIngredient, setEditingIngredient] = useState<Ingredient | null>(null);
  const [ingredientForm, setIngredientForm] = useState(defaultIngredientForm);
  const [deletingIngredient, setDeletingIngredient] = useState<Ingredient | null>(null);
  const [inventoryDialogOpen, setInventoryDialogOpen] = useState(false);
  const [inventoryDate, setInventoryDate] = useState(getLocalDateInputValue);
  const [dailyCounts, setDailyCounts] = useState<Record<number, string>>(
    () => createDailyCountForm(ingredients)
  );
  const dailyInventories = useCafeStore((state) => state.dailyInventories);
  const setDailyInventories = useCafeStore((state) => state.setDailyInventories);
  const [stockAlertsOpen, setStockAlertsOpen] = useState(false);

  const categories = useMemo(
    () => Array.from(new Set(ingredients.map((ingredient) => ingredient.category))),
    [ingredients]
  );
  const filteredIngredients = useMemo(() => {
    return ingredients
      .filter((ingredient) => {
        const matchesSearch = `${ingredient.name} ${ingredient.category}`
          .toLowerCase()
          .includes(search.trim().toLowerCase());
        const matchesCategory = categoryFilter === "all" || ingredient.category === categoryFilter;
        const status = getIngredientStatus(ingredient);
        const matchesStatus = statusFilter === "all"
          || (statusFilter === "healthy" && status === "En stock")
          || (statusFilter === "low" && status === "Stock faible")
          || (statusFilter === "out" && status === "Rupture");

        return matchesSearch && matchesCategory && matchesStatus;
      })
      .sort((a, b) => {
        if (sortOrder === "quantity-asc") return a.quantity - b.quantity;
        if (sortOrder === "quantity-desc") return b.quantity - a.quantity;
        return a.name.localeCompare(b.name, "fr");
      });
  }, [categoryFilter, ingredients, search, sortOrder, statusFilter]);
  const totalPages = Math.max(1, Math.ceil(filteredIngredients.length / pageSize));
  const page = Math.min(currentPage, totalPages);
  const pageIngredients = filteredIngredients.slice((page - 1) * pageSize, page * pageSize);
  const lowStockCount = ingredients.filter((ingredient) => getIngredientStatus(ingredient) === "Stock faible").length;
  const outOfStockCount = ingredients.filter((ingredient) => getIngredientStatus(ingredient) === "Rupture").length;
  const stockValue = ingredients.reduce((total, ingredient) => total + ingredient.value, 0);
  const currentDailyInventory = dailyInventories.find((inventory) => inventory.date === inventoryDate);
  const alertIngredients = ingredients
    .filter((ingredient) => getIngredientStatus(ingredient) !== "En stock")
    .sort((a, b) => Number(b.quantity <= 0) - Number(a.quantity <= 0));

  useEffect(() => {
    if (hasShownStockAlert.current || !alertIngredients.length) return;
    hasShownStockAlert.current = true;
    const timer = window.setTimeout(() => setStockAlertsOpen(true), 900);
    return () => window.clearTimeout(timer);
  }, [alertIngredients.length]);

  const changeFilter = (change: () => void) => {
    change();
    setCurrentPage(1);
  };

  const openNewIngredient = () => {
    setEditingIngredient(null);
    setIngredientForm(defaultIngredientForm);
    setIngredientDialogOpen(true);
  };

  const openIngredientAdjustment = (ingredient: Ingredient) => {
    setEditingIngredient(ingredient);
    setIngredientForm({
      name: ingredient.name,
      category: ingredient.category,
      quantity: String(ingredient.quantity),
      minStock: String(ingredient.minStock),
      unit: ingredient.unit,
      value: String(ingredient.value),
    });
    setIngredientDialogOpen(true);
  };

  const saveIngredient = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ingredientValues = {
      name: ingredientForm.name.trim(),
      category: ingredientForm.category,
      quantity: Number(ingredientForm.quantity),
      minStock: Number(ingredientForm.minStock),
      unit: ingredientForm.unit,
      value: Number(ingredientForm.value),
    };

    setIngredients((current) => {
      if (editingIngredient) {
        return current.map((ingredient) =>
          ingredient.id === editingIngredient.id
            ? { ...ingredient, ...ingredientValues }
            : ingredient
        );
      }

      const nextId = Math.max(0, ...current.map((ingredient) => ingredient.id)) + 1;
      return [
        ...current,
        {
          id: nextId,
          ...ingredientValues,
          image: initialIngredients[0].image,
        },
      ];
    });
    setIngredientDialogOpen(false);
    setEditingIngredient(null);
    setCurrentPage(1);
  };

  const openDailyInventory = () => {
    setDailyCounts(createDailyCountForm(ingredients));
    setInventoryDialogOpen(true);
  };

  const saveDailyInventory = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIngredients((current) =>
      current.map((ingredient) => withCountedQuantity(
        ingredient,
        Number(dailyCounts[ingredient.id])
      ))
    );
    setDailyInventories((current) => {
      const entry = {
        date: inventoryDate,
        itemCount: ingredients.length,
        recordedAt: new Date().toISOString(),
      };
      return [entry, ...current.filter((inventory) => inventory.date !== inventoryDate)];
    });
    setInventoryDialogOpen(false);
  };

  const deleteIngredient = () => {
    if (!deletingIngredient) return;
    setIngredients((current) =>
      current.filter((ingredient) => ingredient.id !== deletingIngredient.id)
    );
    setDeletingIngredient(null);
  };

  const firstItem = filteredIngredients.length === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastItem = Math.min(page * pageSize, filteredIngredients.length);

  return (
    <div className="flex min-h-screen w-full min-w-0 bg-[#FCF8F2] font-body text-[#1A241E] antialiased">
        <AdminSidebar activePage="stocks" />

      <main className="min-h-screen min-w-0 flex-1 overflow-y-auto p-4 pt-20 sm:px-6 md:pt-8 xl:p-8">
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="mt-1 rounded-xl bg-[#0C3D21] p-2.5 text-white shadow-sm">
              <Box size={24} />
            </div>
            <div>
              <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-[#0C3D21]">
                Café Chic · Gestion des stocks
              </p>
              <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                Inventaire des ingrédients
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Suivez les quantités, les seuils et la valeur de vos ingrédients au quotidien.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start">
            <Button type="button" variant="outline" size="icon" aria-label="Notifications" className="relative bg-white">
              <Bell size={18} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
            </Button>
            <img
              src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop"
              alt="Administrateur"
              className="h-10 w-10 rounded-full border-2 border-white object-cover shadow-sm"
            />
          </div>
        </header>

        <section aria-label="Indicateurs de stock" className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-4 2xl:grid-cols-4">
          <StockKpiCard
            title="Valeur du stock"
            value={formatCurrency(stockValue)}
            trend="+3,1 %"
            icon={<Layers size={21} />}
            iconBg="bg-emerald-100 text-emerald-800"
          />
          <StockKpiCard
            title="Ingrédients suivis"
            value={String(ingredients.length)}
            icon={<Utensils size={21} />}
            iconBg="bg-amber-100 text-amber-800"
          />
          <StockKpiCard
            title="Stocks faibles"
            value={String(lowStockCount)}
            icon={<AlertTriangle size={21} />}
            iconBg="bg-rose-100 text-rose-700"
          />
          <StockKpiCard
            title="Ruptures de stock"
            value={String(outOfStockCount)}
            icon={<Ban size={21} />}
            iconBg="bg-violet-100 text-violet-700"
          />
        </section>

        <section className="mb-6 flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex items-start gap-3">
            <span className="rounded-xl bg-emerald-50 p-2.5 text-[#0C3D21]">
              <CalendarDays size={20} />
            </span>
            <div>
              <h2 className="font-bold text-gray-900">Suivi journalier</h2>
              <p className="mt-0.5 text-sm text-gray-500">
                {currentDailyInventory
                  ? `Inventaire enregistré pour le ${formatInventoryDate(inventoryDate)}.`
                  : `Aucun inventaire enregistré pour le ${formatInventoryDate(inventoryDate)}.`}
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="sr-only" htmlFor="inventory-date">Date de l’inventaire</label>
            <Input
              id="inventory-date"
              type="date"
              value={inventoryDate}
              onChange={(event) => setInventoryDate(event.target.value)}
              aria-label="Date de l’inventaire"
              className="h-10 w-full bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30 sm:w-auto"
            />
            <Button
              type="button"
              onClick={openNewIngredient}
              variant="outline"
              className="border-gray-200 bg-white"
            >
              <Plus size={17} /> Ajouter un ingrédient
            </Button>
            <Button
              type="button"
              onClick={openDailyInventory}
              className="bg-[#0C3D21] text-white hover:bg-[#072B17]"
            >
              <ClipboardCheck size={17} /> Inventaire du jour
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setStockAlertsOpen(true)}
              disabled={alertIngredients.length === 0}
              className="border-rose-200 bg-white text-rose-700 hover:bg-rose-50 hover:text-rose-800"
            >
              <AlertTriangle size={17} />
              Alertes stock
              <Badge variant="outline" className="border-transparent bg-rose-100 px-1.5 text-rose-800">
                {alertIngredients.length}
              </Badge>
            </Button>
          </div>
        </section>

        <section className="min-w-0 space-y-5">
          <div className="min-w-0 rounded-3xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
            <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="font-bold text-gray-900">État des ingrédients</h2>
                <p className="mt-1 text-sm text-gray-500">
                  {currentDailyInventory ? "Quantités relevées lors du dernier inventaire." : "Quantités et seuils enregistrés."}
                </p>
              </div>
              <div className="relative w-full lg:max-w-xs">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <Input
                  value={search}
                  onChange={(event) => changeFilter(() => setSearch(event.target.value))}
                  placeholder="Rechercher un ingrédient..."
                  aria-label="Rechercher un ingrédient"
                  className="h-10 border-gray-200 bg-gray-50 pl-9 focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30"
                />
              </div>
            </div>

            <div className="mb-5 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <Select value={categoryFilter} onValueChange={(value) => changeFilter(() => setCategoryFilter(value))}>
                <SelectTrigger className="h-10 w-full bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30">
                  <SelectValue placeholder="Toutes les catégories" />
                </SelectTrigger>
                <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
                  <SelectItem value="all">Toutes les catégories</SelectItem>
                  {categories.map((category) => <SelectItem key={category} value={category}>{category}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={(value) => changeFilter(() => setStatusFilter(value))}>
                <SelectTrigger className="h-10 w-full bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30">
                  <SelectValue placeholder="Tous les états" />
                </SelectTrigger>
                <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
                  <SelectItem value="all">Tous les états</SelectItem>
                  <SelectItem value="healthy">En stock</SelectItem>
                  <SelectItem value="low">Stock faible</SelectItem>
                  <SelectItem value="out">Rupture</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sortOrder} onValueChange={(value) => changeFilter(() => setSortOrder(value))}>
                <SelectTrigger className="h-10 w-full bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30">
                  <SelectValue placeholder="Trier par" />
                </SelectTrigger>
                <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
                  <SelectItem value="name">Nom (A à Z)</SelectItem>
                  <SelectItem value="quantity-asc">Quantité croissante</SelectItem>
                  <SelectItem value="quantity-desc">Quantité décroissante</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3 md:hidden">
              {pageIngredients.length ? pageIngredients.map((ingredient) => (
                <IngredientCard
                  key={ingredient.id}
                  ingredient={ingredient}
                  onEdit={() => openIngredientAdjustment(ingredient)}
                  onDelete={() => setDeletingIngredient(ingredient)}
                />
              )) : <EmptyState />}
            </div>

            <div className="hidden overflow-x-auto md:block">
              <Table className="min-w-[700px]">
                <TableHeader className="bg-gray-50/80 [&_tr]:border-0">
                  <TableRow className="border-0 text-[11px] font-bold uppercase tracking-wide text-gray-500">
                    <TableHead className="px-3">Ingrédient</TableHead>
                    <TableHead className="px-3">Catégorie</TableHead>
                    <TableHead className="px-3">Quantité</TableHead>
                    <TableHead className="px-3">Seuil min.</TableHead>
                    <TableHead className="px-3">Valeur</TableHead>
                    <TableHead className="px-3">Statut</TableHead>
                    <TableHead className="px-3 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pageIngredients.length ? pageIngredients.map((ingredient) => (
                    <IngredientTableRow
                      key={ingredient.id}
                      ingredient={ingredient}
                      onEdit={() => openIngredientAdjustment(ingredient)}
                      onDelete={() => setDeletingIngredient(ingredient)}
                    />
                  )) : (
                    <TableRow className="border-0">
                      <TableCell colSpan={7} className="h-28 text-center text-sm text-gray-500">
                        Aucun ingrédient ne correspond à ces filtres.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            <div className="mt-5 flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
                <span>Afficher</span>
                <Select
                  value={String(pageSize)}
                  onValueChange={(value) => changeFilter(() => setPageSize(Number(value)))}
                >
                  <SelectTrigger className="h-9 w-[92px] bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
                    {pageSizeOptions.map((size) => <SelectItem key={size} value={String(size)}>{size}</SelectItem>)}
                  </SelectContent>
                </Select>
                <span>sur {filteredIngredients.length}</span>
              </div>
              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <p className="text-xs text-gray-500">
                  {firstItem}–{lastItem} sur {filteredIngredients.length}
                </p>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={page <= 1}
                    onClick={() => setCurrentPage(page - 1)}
                  >
                    Précédent
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={page >= totalPages}
                    onClick={() => setCurrentPage(page + 1)}
                  >
                    Suivant
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Dialog open={stockAlertsOpen} onOpenChange={setStockAlertsOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto rounded-3xl border-gray-200 bg-white p-0 text-gray-900 shadow-2xl sm:max-w-xl">
          <DialogHeader className="border-b border-gray-100 bg-rose-50/70 px-6 py-5 text-left">
            <div className="flex items-start gap-4">
              <span className="rounded-2xl bg-rose-100 p-3 text-rose-700">
                <AlertTriangle size={23} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <DialogTitle className="text-lg font-bold text-gray-900">
                    Alertes de stock
                  </DialogTitle>
                  <Badge variant="outline" className="border-rose-200 bg-white text-rose-700">
                    {alertIngredients.length} à vérifier
                  </Badge>
                </div>
                <DialogDescription className="mt-1 text-sm text-gray-600">
                  Certains ingrédients ont atteint leur seuil minimum ou sont en rupture.
                  Vérifiez ces quantités avant de poursuivre.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-2 px-4 py-4 sm:px-6">
            {alertIngredients.length ? alertIngredients.map((ingredient) => (
              <button
                type="button"
                key={ingredient.id}
                onClick={() => {
                  setSearch(ingredient.name);
                  setCategoryFilter("all");
                  setStatusFilter(getIngredientStatus(ingredient) === "Rupture" ? "out" : "low");
                  setCurrentPage(1);
                  setStockAlertsOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-2xl border border-gray-100 bg-white p-3 text-left transition-colors hover:border-rose-200 hover:bg-rose-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C3D21]/40"
              >
                <img src={ingredient.image} alt="" className="h-11 w-11 rounded-xl object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-gray-900">{ingredient.name}</span>
                  <span className="mt-0.5 block text-xs text-gray-500">
                    {ingredient.quantity} {ingredient.unit} disponibles · seuil {ingredient.minStock} {ingredient.unit}
                  </span>
                </span>
                <StatusBadge status={getIngredientStatus(ingredient)} />
              </button>
            )) : (
              <div className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800">
                Tous les niveaux de stock sont bons.
              </div>
            )}
          </div>

          <DialogFooter className="border-t border-gray-100 px-6 py-4">
            <Button
              type="button"
              onClick={() => setStockAlertsOpen(false)}
              className="w-full bg-[#0C3D21] text-white hover:bg-[#072B17] sm:w-auto"
            >
              Compris, continuer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AdminActionDialog
        action={editingIngredient ? "edit" : "create"}
        open={ingredientDialogOpen}
        onOpenChange={(open) => {
          setIngredientDialogOpen(open);
          if (!open) setEditingIngredient(null);
        }}
        title={editingIngredient ? "Ajuster l’ingrédient" : "Ajouter un ingrédient"}
        description={editingIngredient
          ? "Mettez à jour le niveau, le seuil ou la valeur de cet ingrédient."
          : "Ajoutez un ingrédient à suivre dans votre inventaire quotidien."}
        onSubmit={saveIngredient}
        confirmLabel={editingIngredient ? "Enregistrer l’ajustement" : "Ajouter l’ingrédient"}
      >
        <IngredientFormFields
          value={ingredientForm}
          categories={categories}
          onChange={setIngredientForm}
        />
      </AdminActionDialog>

      <AdminActionDialog
        action="create"
        open={inventoryDialogOpen}
        onOpenChange={setInventoryDialogOpen}
        title="Inventaire journalier"
        description="Comptez les quantités réelles de chaque ingrédient pour cette journée."
        onSubmit={saveDailyInventory}
        confirmLabel="Enregistrer l’inventaire"
      >
        <div className="space-y-4">
          <label htmlFor="daily-inventory-date" className="block space-y-2 text-sm font-medium text-gray-700">
            Date de l’inventaire
            <Input
              id="daily-inventory-date"
              type="date"
              required
              value={inventoryDate}
              onChange={(event) => setInventoryDate(event.target.value)}
              aria-label="Date de l’inventaire"
              className="bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30"
            />
          </label>
          <div className="max-h-[42vh] space-y-2 overflow-y-auto rounded-xl border border-gray-100 p-3">
            {ingredients.map((ingredient) => (
              <label key={ingredient.id} className="flex items-center gap-3 rounded-lg p-2 hover:bg-gray-50">
                <img src={ingredient.image} alt="" className="h-10 w-10 rounded-lg object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-gray-900">{ingredient.name}</span>
                  <span className="text-xs text-gray-500">Seuil : {ingredient.minStock} {ingredient.unit}</span>
                </span>
                <Input
                  type="number"
                  min="0"
                  step="any"
                  required
                  aria-label={`Quantité réelle de ${ingredient.name}`}
                  value={dailyCounts[ingredient.id] ?? ""}
                  onChange={(event) => setDailyCounts((current) => ({
                    ...current,
                    [ingredient.id]: event.target.value,
                  }))}
                  className="h-9 w-24 bg-white text-right focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30"
                />
                <span className="w-12 text-xs text-gray-500">{ingredient.unit}</span>
              </label>
            ))}
          </div>
        </div>
      </AdminActionDialog>

      <AdminActionDialog
        action="delete"
        open={deletingIngredient !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingIngredient(null);
        }}
        title="Supprimer cet ingrédient ?"
        description={deletingIngredient
          ? `« ${deletingIngredient.name} » sera retiré de l’inventaire et des relevés locaux.`
          : "Cet ingrédient sera retiré de l’inventaire."}
        onConfirm={deleteIngredient}
      />
    </div>
  );
}

function StockKpiCard({
  title,
  value,
  trend,
  icon,
  iconBg,
}: {
  title: string;
  value: string;
  trend?: string;
  icon: ReactNode;
  iconBg: string;
}) {
  return (
    <article className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <span className={`rounded-xl p-3 ${iconBg}`}>{icon}</span>
        {trend && (
          <Badge variant="outline" className="gap-1 border-transparent bg-emerald-50 text-xs font-semibold text-emerald-700">
            <TrendingUp size={14} /> {trend}
          </Badge>
        )}
      </div>
      <p className="mt-5 text-sm font-medium text-gray-500">{title}</p>
      <p className="mt-1 break-words text-2xl font-bold tracking-tight text-gray-900">{value}</p>
    </article>
  );
}

function StatusBadge({ status }: { status: string }) {
  const style = status === "Rupture"
    ? "bg-rose-50 text-rose-700"
    : status === "Stock faible"
      ? "bg-amber-50 text-amber-700"
      : "bg-emerald-50 text-emerald-700";

  return (
    <Badge variant="outline" className={`whitespace-nowrap border-transparent ${style}`}>
      {status}
    </Badge>
  );
}

function IngredientActions({
  ingredient,
  onEdit,
  onDelete,
}: {
  ingredient: Ingredient;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Actions pour ${ingredient.name}`}
          className="text-gray-500 hover:bg-gray-100 hover:text-gray-900"
        >
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 border-gray-200 bg-white text-gray-900 shadow-xl">
        <DropdownMenuItem
          onSelect={onEdit}
          className="text-emerald-700 focus:bg-emerald-50 focus:text-emerald-800 [&_svg]:text-emerald-700"
        >
          <Pencil /> Ajuster le stock
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onSelect={onDelete}
          className="text-red-600 focus:bg-red-50 focus:text-red-700 [&_svg]:text-red-600"
        >
          <Trash2 /> Supprimer
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function IngredientTableRow({
  ingredient,
  onEdit,
  onDelete,
}: {
  ingredient: Ingredient;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const status = getIngredientStatus(ingredient);

  return (
    <TableRow className="border-0 even:bg-gray-50/50 hover:bg-emerald-50/50">
      <TableCell className="px-3 py-3">
        <div className="flex items-center gap-3">
          <img src={ingredient.image} alt="" className="h-10 w-10 rounded-lg object-cover" />
          <span className="font-semibold text-gray-900">{ingredient.name}</span>
        </div>
      </TableCell>
      <TableCell className="px-3 py-3">
        <Badge variant="outline" className={`border-transparent ${categoryColors[ingredient.category] ?? "bg-slate-100 text-slate-700"}`}>
          {ingredient.category}
        </Badge>
      </TableCell>
      <TableCell className="px-3 py-3 font-semibold text-gray-900">
        {ingredient.quantity} {ingredient.unit}
      </TableCell>
      <TableCell className="px-3 py-3 text-gray-600">
        {ingredient.minStock} {ingredient.unit}
      </TableCell>
      <TableCell className="px-3 py-3 font-medium tabular-nums text-gray-900">
        {formatCurrency(ingredient.value)}
      </TableCell>
      <TableCell className="px-3 py-3"><StatusBadge status={status} /></TableCell>
      <TableCell className="px-3 py-3 text-right">
        <IngredientActions ingredient={ingredient} onEdit={onEdit} onDelete={onDelete} />
      </TableCell>
    </TableRow>
  );
}

function IngredientCard({
  ingredient,
  onEdit,
  onDelete,
}: {
  ingredient: Ingredient;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <article className="rounded-2xl border border-gray-100 bg-white p-3">
      <div className="flex items-center gap-3">
        <img src={ingredient.image} alt="" className="h-12 w-12 rounded-xl object-cover" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-gray-900">{ingredient.name}</p>
          <Badge variant="outline" className={`mt-1 border-transparent ${categoryColors[ingredient.category] ?? "bg-slate-100 text-slate-700"}`}>
            {ingredient.category}
          </Badge>
        </div>
        <IngredientActions ingredient={ingredient} onEdit={onEdit} onDelete={onDelete} />
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-gray-100 pt-3 text-sm">
        <div>
          <dt className="text-xs text-gray-500">Quantité</dt>
          <dd className="mt-1 font-semibold text-gray-900">{ingredient.quantity} {ingredient.unit}</dd>
        </div>
        <div>
          <dt className="text-xs text-gray-500">Seuil minimal</dt>
          <dd className="mt-1 text-gray-700">{ingredient.minStock} {ingredient.unit}</dd>
        </div>
        <div>
          <dt className="text-xs text-gray-500">Valeur</dt>
          <dd className="mt-1 font-semibold text-gray-900">{formatCurrency(ingredient.value)}</dd>
        </div>
        <div>
          <dt className="text-xs text-gray-500">État</dt>
          <dd className="mt-1"><StatusBadge status={getIngredientStatus(ingredient)} /></dd>
        </div>
      </dl>
    </article>
  );
}

function IngredientFormFields({
  value,
  categories,
  onChange,
}: {
  value: IngredientForm;
  categories: string[];
  onChange: (value: IngredientForm) => void;
}) {
  const update = (key: keyof IngredientForm, nextValue: string) => {
    onChange({ ...value, [key]: nextValue });
  };
  const controlClass = "bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30";

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="space-y-2 text-sm font-medium text-gray-700">
        Nom de l’ingrédient
        <Input required value={value.name} onChange={(event) => update("name", event.target.value)} className={controlClass} />
      </label>
      <label className="space-y-2 text-sm font-medium text-gray-700">
        Catégorie
        <Select value={value.category} onValueChange={(next) => update("category", next)}>
          <SelectTrigger className={`w-full ${controlClass}`}><SelectValue /></SelectTrigger>
          <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
            {Array.from(new Set([...categories, value.category])).map((category) => (
              <SelectItem key={category} value={category}>{category}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </label>
      <label className="space-y-2 text-sm font-medium text-gray-700">
        Quantité actuelle
        <Input required min="0" step="any" type="number" value={value.quantity} onChange={(event) => update("quantity", event.target.value)} className={controlClass} />
      </label>
      <label className="space-y-2 text-sm font-medium text-gray-700">
        Seuil minimal
        <Input required min="0" step="any" type="number" value={value.minStock} onChange={(event) => update("minStock", event.target.value)} className={controlClass} />
      </label>
      <label className="space-y-2 text-sm font-medium text-gray-700">
        Unité
        <Select value={value.unit} onValueChange={(next) => update("unit", next)}>
          <SelectTrigger className={`w-full ${controlClass}`}><SelectValue /></SelectTrigger>
          <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
            {unitOptions.map((unit) => <SelectItem key={unit} value={unit}>{unit}</SelectItem>)}
          </SelectContent>
        </Select>
      </label>
      <label className="space-y-2 text-sm font-medium text-gray-700">
        Valeur totale (FCFA)
        <Input required min="0" step="1" type="number" value={value.value} onChange={(event) => update("value", event.target.value)} className={controlClass} />
      </label>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border border-dashed border-gray-200 px-4 py-12 text-center text-sm text-gray-500 md:col-span-full">
      Aucun ingrédient ne correspond à ces filtres.
    </div>
  );
}
