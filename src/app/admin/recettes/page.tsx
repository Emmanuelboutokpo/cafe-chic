"use client";

import React, { useMemo, useState, type FormEvent } from "react";
import {
  BookOpen, BarChart3, Bell, Calendar, ChevronDown, Search, ChefHat,
  Layers, Tag, TrendingUp, Pencil, Trash2, ShoppingBasket, ClipboardList, Copy, Plus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminActionDialog } from "@/components/admin/AdminActionDialog";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useCafeStore } from "@/store";
import { burgerIngredients, recipeCategories } from "@/data/common.data";
import type { Recipe } from "@/types/cafe";

type RecipeForm = Pick<Recipe, "name" | "category" | "description">;

const emptyRecipeForm: RecipeForm = { name: "", category: "Plat", description: "" };

export default function AdminRecettesPage() {
  const [activeTab, setActiveTab] = useState<"ingredients" | "cout" | "instructions">("ingredients");
  const recipes = useCafeStore((state) => state.recipes);
  const setRecipes = useCafeStore((state) => state.setRecipes);
  const [selectedRecipeId, setSelectedRecipeId] = useState(1);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [recipeDialogOpen, setRecipeDialogOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);
  const [deletingRecipe, setDeletingRecipe] = useState<Recipe | null>(null);
  const [recipeForm, setRecipeForm] = useState<RecipeForm>(emptyRecipeForm);

  const filteredRecipes = useMemo(() => recipes.filter((recipe) => {
    const matchesSearch = `${recipe.name} ${recipe.description}`.toLowerCase().includes(search.trim().toLowerCase());
    const matchesCategory = categoryFilter === "all" || recipe.category === categoryFilter;
    return matchesSearch && matchesCategory;
  }), [categoryFilter, recipes, search]);
  const selectedRecipe = recipes.find((recipe) => recipe.id === selectedRecipeId) ?? recipes[0];

  const openRecipeDialog = (recipe?: Recipe) => {
    setEditingRecipe(recipe ?? null);
    setRecipeForm(recipe
      ? { name: recipe.name, category: recipe.category, description: recipe.description }
      : emptyRecipeForm);
    setRecipeDialogOpen(true);
  };

  const duplicateSelectedRecipe = () => {
    setEditingRecipe(null);
    setRecipeForm({
      name: `${selectedRecipe.name} (copie)`,
      category: selectedRecipe.category,
      description: selectedRecipe.description,
    });
    setRecipeDialogOpen(true);
  };

  const saveRecipe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = recipeForm.name.trim();
    const description = recipeForm.description.trim();

    if (editingRecipe) {
      setRecipes((current) => current.map((recipe) =>
        recipe.id === editingRecipe.id ? { ...recipe, ...recipeForm, name, description } : recipe
      ));
      setSelectedRecipeId(editingRecipe.id);
    } else {
      const newRecipe: Recipe = {
        id: Math.max(0, ...recipes.map((recipe) => recipe.id)) + 1,
        ...recipeForm,
        name,
        description,
        ingredientsCount: 0,
        image: recipes[0]?.image ?? "",
      };
      setRecipes((current) => [...current, newRecipe]);
      setSelectedRecipeId(newRecipe.id);
    }

    setRecipeDialogOpen(false);
    setEditingRecipe(null);
  };

  const deleteRecipe = () => {
    if (!deletingRecipe || recipes.length <= 1) return;
    const remaining = recipes.filter((recipe) => recipe.id !== deletingRecipe.id);
    setRecipes(remaining);
    if (selectedRecipeId === deletingRecipe.id) setSelectedRecipeId(remaining[0].id);
    setDeletingRecipe(null);
  };

  return (
    <div className="min-h-screen w-full min-w-0 bg-[#FCF8F2] flex font-body text-[#1A241E] antialiased">
      
      <AdminSidebar activePage="recettes" />

      {/* ================= CONTENU PRINCIPAL ================= */}
      <main className="min-w-0 flex-1 overflow-y-auto min-h-screen p-4 pt-20 sm:px-6 md:pt-8 xl:p-8">
        
        {/* Header Top */}
        <header className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="p-2.5 bg-[#0C3D21] rounded-xl text-white mt-1 shadow-sm">
              <BookOpen size={24} />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">Gestion des recettes</h1>
              <p className="text-gray-500 mt-0.5 text-sm">Définissez les ingrédients et quantités de chaque plat.</p>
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
          <RecipeKpiCard 
            title="Recettes enregistrées" 
            value={String(recipes.length)} 
            icon={<ChefHat size={22} className="text-[#0C3D21]" />}
            bgColor="bg-[#F0F9F4]"
            iconBg="bg-[#D1F2DF]"
          />
          <RecipeKpiCard 
            title="Coût moyen des plats" 
            value="2 150 FCFA" 
            icon={<Layers size={22} className="text-[#B45309]" />}
            bgColor="bg-[#FFFBF0]"
            iconBg="bg-[#FCE9BC]"
          />
          <RecipeKpiCard 
            title="Prix de vente moyen" 
            value="4 200 FCFA" 
            icon={<Tag size={22} className="text-[#B91C1C]" />}
            bgColor="bg-[#FFF5F5]"
            iconBg="bg-[#FED7D7]"
          />
          <RecipeKpiCard 
            title="Marge moyenne" 
            value="+95 %" 
            icon={<TrendingUp size={22} className="text-[#0C3D21]" />}
            bgColor="bg-[#F0F9F4]"
            iconBg="bg-[#D1F2DF]"
            valueColor="text-green-700"
          />
        </div>

        {/* 2. LAYOUT PRINCIPAL : Liste des recettes (Gauche) + Détail (Droite) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 mb-6 items-start">
          
          {/* Liste des recettes (4 colonnes) */}
          <div className="xl:col-span-4 rounded-3xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 text-base font-bold text-gray-900">
                <ChefHat size={18} className="text-[#0C3D21]" /> Liste des recettes
              </h3>
              <Button
                type="button"
                size="sm"
                onClick={() => openRecipeDialog()}
                className="bg-[#0C3D21] text-white hover:bg-[#072B17]"
              >
                <Plus size={15} /> Ajouter
              </Button>
            </div>

            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} aria-hidden="true" />
              <Input 
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Rechercher une recette..." 
                aria-label="Rechercher une recette"
                className="h-10 border-gray-200 bg-gray-50 pl-9 text-sm focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30"
              />
            </div>

            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="mb-4 h-10 w-full bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30">
                <SelectValue placeholder="Toutes les catégories" />
              </SelectTrigger>
              <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
                <SelectItem value="all">Toutes les catégories</SelectItem>
                {recipeCategories.map((category) => <SelectItem key={category} value={category}>{category}</SelectItem>)}
              </SelectContent>
            </Select>

            <div className="space-y-2.5">
              {filteredRecipes.length ? filteredRecipes.map((recipe) => {
                const isSelected = selectedRecipeId === recipe.id;
                return (
                  <button
                    type="button"
                    key={recipe.id}
                    onClick={() => setSelectedRecipeId(recipe.id)}
                    className={`flex w-full items-center justify-between rounded-2xl border p-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C3D21]/40 ${
                      isSelected
                        ? "border-emerald-200 bg-emerald-50 shadow-sm"
                        : "border-gray-100 bg-white hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <img src={recipe.image} alt={recipe.name} className="w-12 h-12 rounded-xl object-cover shadow-sm" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-gray-900">{recipe.name}</p>
                        <p className="mt-0.5 text-xs text-gray-500">{recipe.ingredientsCount} ingrédients</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="border-transparent bg-gray-100 text-gray-600">{recipe.category}</Badge>
                  </button>
                );
              }) : (
                <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500">Aucune recette ne correspond à ces filtres.</p>
              )}
            </div>
          </div>

          {/* Détail de la recette (8 colonnes) */}
          <div className="min-w-0 xl:col-span-8 bg-white rounded-3xl p-4 sm:p-6 shadow-sm border border-gray-100">
            
            {/* En-tête recette */}
            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex min-w-0 items-center gap-4">
                <img src={selectedRecipe.image} alt="" className="h-16 w-16 rounded-2xl object-cover shadow-md sm:h-20 sm:w-20" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate font-serif text-xl font-bold text-gray-900 sm:text-2xl">{selectedRecipe.name}</h3>
                    <Badge variant="outline" className="shrink-0 border-transparent bg-amber-50 text-amber-800">{selectedRecipe.category}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-gray-500">{selectedRecipe.description}</p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label={`Dupliquer ${selectedRecipe.name}`}
                  onClick={duplicateSelectedRecipe}
                  className="border-gray-200 text-gray-600"
                >
                  <Copy size={16} />
                </Button>
                <Button
                  type="button"
                  onClick={() => openRecipeDialog(selectedRecipe)}
                  className="h-9 bg-[#0C3D21] px-4 text-xs font-bold text-white hover:bg-[#072B17]"
                >
                  <Pencil size={14} /> Modifier
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label={`Supprimer ${selectedRecipe.name}`}
                  onClick={() => setDeletingRecipe(selectedRecipe)}
                  className="border-rose-100 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                >
                  <Trash2 size={16} />
                </Button>
              </div>
            </div>

            {/* Onglets */}
            <div className="flex gap-2 border-b border-gray-100 pb-3 mb-4 overflow-x-auto">
              <button 
                onClick={() => setActiveTab("ingredients")}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all
                  ${activeTab === "ingredients" ? "bg-[#0C3D21] text-white shadow-sm" : "text-gray-600 hover:bg-gray-50"}`}
              >
                <ShoppingBasket size={15} /> Ingrédients ({selectedRecipe.ingredientsCount})
              </button>
              <button 
                onClick={() => setActiveTab("cout")}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all
                  ${activeTab === "cout" ? "bg-[#0C3D21] text-white shadow-sm" : "text-gray-600 hover:bg-gray-50"}`}
              >
                <BarChart3 size={15} /> Coût & rentabilité
              </button>
              <button 
                onClick={() => setActiveTab("instructions")}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all
                  ${activeTab === "instructions" ? "bg-[#0C3D21] text-white shadow-sm" : "text-gray-600 hover:bg-gray-50"}`}
              >
                <ClipboardList size={15} /> Instructions
              </button>
            </div>

            {activeTab === "ingredients" && (
              selectedRecipe.id === 1 ? (
                <div className="overflow-x-auto rounded-2xl border border-gray-100">
                  <Table className="min-w-[600px]">
                    <TableHeader className="bg-gray-50/80 [&_tr]:border-0">
                      <TableRow className="border-0 text-[11px] font-bold uppercase tracking-wide text-gray-500">
                        <TableHead className="px-3">Ingrédient</TableHead>
                        <TableHead className="px-3 text-center">Quantité</TableHead>
                        <TableHead className="px-3 text-center">Unité</TableHead>
                        <TableHead className="px-3 text-right">Coût unitaire</TableHead>
                        <TableHead className="px-3 text-right">Coût total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {burgerIngredients.map((ingredient) => (
                        <TableRow key={ingredient.name} className="border-0 even:bg-gray-50/50 hover:bg-emerald-50/50">
                          <TableCell className="px-3 py-3">
                            <div className="flex items-center gap-2.5">
                              <img src={ingredient.image} alt="" className="h-8 w-8 rounded-lg object-cover" />
                              <span className="font-semibold text-gray-900">{ingredient.name}</span>
                            </div>
                          </TableCell>
                          <TableCell className="px-3 text-center font-medium">{ingredient.quantity}</TableCell>
                          <TableCell className="px-3 text-center text-gray-500">{ingredient.unit}</TableCell>
                          <TableCell className="px-3 text-right text-gray-600">{ingredient.unitCost}</TableCell>
                          <TableCell className="px-3 text-right font-semibold text-[#0C3D21]">{ingredient.totalCost}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-gray-200 p-8 text-center text-sm text-gray-500">
                  Les ingrédients de cette recette ne sont pas encore renseignés.
                </div>
              )
            )}

            {activeTab === "cout" && (
              <div className="grid grid-cols-1 gap-3 border-t border-gray-100 pt-4 md:grid-cols-3">
                <RecipeMetric label="Coût de revient" value={selectedRecipe.id === 1 ? "698 FCFA" : "À renseigner"} />
                <RecipeMetric label="Prix de vente" value={selectedRecipe.id === 1 ? "4 000 FCFA" : "À renseigner"} />
                <RecipeMetric label="Marge estimée" value={selectedRecipe.id === 1 ? "+3 302 FCFA (≈ 473 %)" : "À renseigner"} />
              </div>
            )}

            {activeTab === "instructions" && (
              <div className="rounded-2xl bg-gray-50 p-5">
                <h4 className="font-semibold text-gray-900">Préparation</h4>
                {selectedRecipe.id === 1 ? (
                  <ol className="mt-3 list-inside list-decimal space-y-2 text-sm text-gray-600">
                    <li>Préparer et assaisonner le steak.</li>
                    <li>Cuire le steak puis toaster le pain.</li>
                    <li>Assembler avec la salade, la tomate, le fromage et la sauce.</li>
                  </ol>
                ) : (
                  <p className="mt-2 text-sm text-gray-500">Aucune instruction n’a encore été ajoutée à cette recette.</p>
                )}
              </div>
            )}

          </div>
        </div>

      </main>

      <AdminActionDialog
        action={editingRecipe ? "edit" : "create"}
        open={recipeDialogOpen}
        onOpenChange={setRecipeDialogOpen}
        title={editingRecipe ? "Modifier la recette" : "Ajouter une recette"}
        description="Renseignez le nom, la catégorie et la description de la recette."
        onSubmit={saveRecipe}
        confirmLabel={editingRecipe ? "Enregistrer les modifications" : "Ajouter la recette"}
      >
        <div className="grid gap-4">
          <label className="space-y-2 text-sm font-medium text-gray-700">
            Nom de la recette
            <Input
              required
              value={recipeForm.name}
              onChange={(event) => setRecipeForm((current) => ({ ...current, name: event.target.value }))}
              className="bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30"
            />
          </label>
          <label className="space-y-2 text-sm font-medium text-gray-700">
            Catégorie
            <Select value={recipeForm.category} onValueChange={(category) => setRecipeForm((current) => ({ ...current, category }))}>
              <SelectTrigger className="w-full bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
                {recipeCategories.map((category) => <SelectItem key={category} value={category}>{category}</SelectItem>)}
              </SelectContent>
            </Select>
          </label>
          <label className="space-y-2 text-sm font-medium text-gray-700">
            Description
            <Input
              required
              value={recipeForm.description}
              onChange={(event) => setRecipeForm((current) => ({ ...current, description: event.target.value }))}
              className="bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30"
            />
          </label>
        </div>
      </AdminActionDialog>

      <AdminActionDialog
        action="delete"
        open={deletingRecipe !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingRecipe(null);
        }}
        title="Supprimer cette recette ?"
        description={deletingRecipe
          ? `« ${deletingRecipe.name} » sera retirée de la liste des recettes.`
          : "Cette recette sera retirée de la liste."}
        confirmDisabled={recipes.length <= 1}
        onConfirm={deleteRecipe}
      />
    </div>
  );
}

function RecipeMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className="mt-1 font-bold text-gray-900">{value}</p>
    </div>
  );
}

function RecipeKpiCard({ title, value, icon, bgColor, iconBg, valueColor = "text-gray-900" }: any) {
  return (
    <div className={`${bgColor} rounded-2xl p-4 border border-white shadow-sm flex items-center gap-4`}>
      <div className={`${iconBg} p-3 rounded-xl shrink-0`}>
        {icon}
      </div>
      <div>
        <p className="text-xs font-semibold text-gray-600 mb-0.5">{title}</p>
        <p className={`text-xl font-black ${valueColor}`}>{value}</p>
      </div>
    </div>
  );
}