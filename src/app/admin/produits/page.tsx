"use client";

import { useState, type FormEvent } from "react";
import {
  Bell, Calendar, ChevronDown, ClipboardList, Eye, Grid2X2,
  MoreHorizontal, Pencil, Plus, Search, Trash2, Utensils,
} from "lucide-react";
import { useCafeStore } from "@/store";
import { productCategories } from "@/data/common.data";
import type { CafeProduct } from "@/types/cafe";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Badge } from "@/components/ui/badge";
import { AdminActionDialog } from "@/components/admin/AdminActionDialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Product = Omit<CafeProduct, "price"> & {
  price: string;
  categoryColor: string;
};

type ProductFormValues = {
  name: string;
  description: string;
  category: CafeProduct["category"];
  price: string;
  stock: string;
  status: CafeProduct["status"];
};

const categoryColors: Record<string, string> = {
  Plats: "bg-[#FEF3C7] text-[#92400E]",
  Boissons: "bg-[#DBEAFE] text-[#1E40AF]",
  Desserts: "bg-[#FCE7F3] text-[#9D174D]",
  "Petits-déjeuners": "bg-[#FFEDD5] text-[#9A3412]",
  Snacks: "bg-[#EDE9FE] text-[#5B21B6]",
};

const emptyProductForm: ProductFormValues = {
  name: "",
  description: "",
  category: "Plats",
  price: "",
  stock: "Illimité",
  status: "Disponible",
};

export default function AdminProduitsPage() {
  const [activeTab, setActiveTab] = useState<"produits" | "menus" | "categories">("produits");
  const cafeProducts = useCafeStore((state) => state.products);
  const setCafeProducts = useCafeStore((state) => state.setProducts);
  const categories = productCategories;
  const products: Product[] = cafeProducts.map((product) => ({
    ...product,
    price: `${product.price.toLocaleString("fr-FR")} FCFA`,
    categoryColor: categoryColors[product.category] ?? categoryColors.Plats,
  }));
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("recent");
  const [currentPage, setCurrentPage] = useState(1);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState<ProductFormValues>(emptyProductForm);
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);

  const pageSize = 5;
  const filteredProducts = products
    .filter((product) => {
      const matchesSearch = `${product.name} ${product.description}`
        .toLowerCase()
        .includes(searchQuery.trim().toLowerCase());
      const matchesCategory = categoryFilter === "all" || product.category === categoryFilter;
      const matchesStatus = statusFilter === "all"
        || (statusFilter === "available" && product.status === "Disponible")
        || (statusFilter === "unavailable" && product.status !== "Disponible");

      return matchesSearch && matchesCategory && matchesStatus;
    })
    .sort((a, b) => sortOrder === "name" ? a.name.localeCompare(b.name, "fr") : b.id - a.id);
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const page = Math.min(currentPage, totalPages);
  const pageProducts = filteredProducts.slice((page - 1) * pageSize, page * pageSize);
  const firstProductIndex = filteredProducts.length === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastProductIndex = Math.min(page * pageSize, filteredProducts.length);

  const openCreateDialog = () => {
    setEditingProduct(null);
    setProductForm(emptyProductForm);
    setEditorOpen(true);
  };

  const openEditDialog = (product: Product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      description: product.description ?? "",
      category: product.category,
      price: product.price.replace(/\D/g, ""),
      stock: product.stock,
      status: product.status,
    });
    setEditorOpen(true);
  };

  const saveProduct = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const productDetails = {
      name: productForm.name.trim(),
      description: productForm.description.trim(),
      category: productForm.category,
      price: Number(productForm.price),
      stock: productForm.stock.trim() || "Illimité",
      status: productForm.status,
      image: editingProduct?.image ?? cafeProducts[0]?.image ?? "",
    };

    setCafeProducts((currentProducts) => {
      if (editingProduct) {
        return currentProducts.map((product) =>
          product.id === editingProduct.id ? { ...product, ...productDetails } : product
        );
      }

      const nextId = Math.max(0, ...currentProducts.map((product) => product.id)) + 1;
      return [...currentProducts, { id: nextId, ...productDetails }];
    });
    setEditorOpen(false);
    setEditingProduct(null);
    setCurrentPage(1);
  };

  const deleteProduct = () => {
    if (!deletingProduct) return;
    setCafeProducts((currentProducts) =>
      currentProducts.filter((product) => product.id !== deletingProduct.id)
    );
    setDeletingProduct(null);
  };

  return (
    <div className="min-h-screen w-full min-w-0 bg-[#FCF8F2] flex font-body text-[#1A241E] antialiased">
      
      <AdminSidebar activePage="produits" />

      {/* ================= CONTENU PRINCIPAL ================= */}
      <main className="min-w-0 flex-1 overflow-y-auto min-h-screen p-4 pt-20 sm:px-6 md:pt-8 xl:p-8">
        
        {/* Header Top */}
        <header className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="p-2.5 bg-[#0C3D21] rounded-xl text-white mt-1 shadow-sm">
              <Utensils size={24} />
            </div>
            <div>
              <h2 className="text-3xl font-serif italic font-bold text-gray-900">Menus</h2>
              <p className="text-gray-500 mt-0.5 text-sm">Gérez les plats, boissons et desserts de votre restaurant.</p>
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

        {/* Barre d'onglets + Bouton Ajouter */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex w-full gap-1 overflow-x-auto rounded-full border border-gray-200 bg-white p-1.5 shadow-sm sm:w-auto">
            <button 
              onClick={() => setActiveTab("produits")}
              className={`shrink-0 px-5 py-2 rounded-full text-sm font-bold flex items-center gap-2 transition-all
                ${activeTab === "produits" ? "bg-[#0C3D21] text-white shadow-sm" : "text-gray-600 hover:bg-gray-50"}`}
            >
              <Utensils size={16} /> Menus ({products.length})
            </button>
            
            <button 
              onClick={() => setActiveTab("categories")}
              className={`shrink-0 px-5 py-2 rounded-full text-sm font-bold flex items-center gap-2 transition-all
                ${activeTab === "categories" ? "bg-[#0C3D21] text-white shadow-sm" : "text-gray-600 hover:bg-gray-50"}`}
            >
              <Grid2X2 size={16} /> Catégories ({categories.length})
            </button>
          </div>

          <Button
            type="button"
            onClick={openCreateDialog}
            className="w-full justify-center rounded-full bg-[#0C3D21] px-5 py-2.5 font-bold text-white shadow-md hover:bg-[#072B17] sm:w-auto"
          >
            <Plus size={18} />
            Ajouter un menu
          </Button>
        </div>

        <div className="mb-8 min-w-0 rounded-3xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
            
            {/* Barre de recherche et filtres */}
            <div className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_190px_170px_170px]">
              <div className="relative min-w-0">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <Input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => {
                    setSearchQuery(event.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Rechercher un menu..."
                  aria-label="Rechercher un menu"
                  className="h-11 rounded-xl border-gray-200 bg-gray-50 pl-10 text-sm focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30"
                />
              </div>
              <Select
                value={categoryFilter}
                onValueChange={(value) => {
                  setCategoryFilter(value);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="h-11 w-full rounded-xl border-gray-200 bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30">
                  <SelectValue placeholder="Toutes les catégories" />
                </SelectTrigger>
                <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
                  <SelectItem value="all">Toutes les catégories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>{category}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={statusFilter}
                onValueChange={(value) => {
                  setStatusFilter(value);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="h-11 w-full rounded-xl border-gray-200 bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30">
                  <SelectValue placeholder="Tous les statuts" />
                </SelectTrigger>
                <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="available">Disponible</SelectItem>
                  <SelectItem value="unavailable">Indisponible</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sortOrder} onValueChange={setSortOrder}>
                <SelectTrigger className="h-11 w-full rounded-xl border-gray-200 bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30">
                  <SelectValue placeholder="Trier par" />
                </SelectTrigger>
                <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
                  <SelectItem value="recent">Plus récents</SelectItem>
                  <SelectItem value="name">Nom (A à Z)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3 xl:hidden">
              {pageProducts.length > 0 ? pageProducts.map((prod) => (
                <article
                  key={prod.id}
                  className="rounded-2xl border border-gray-100 bg-white p-3 sm:p-4"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="h-14 w-14 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-bold text-gray-900">{prod.name}</h3>
                      <p className="mt-0.5 text-xs text-gray-500">{prod.description}</p>
                      <span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${prod.categoryColor}`}>
                        {prod.category}
                      </span>
                    </div>
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-gray-100 pt-3">
                    <div>
                      <dt className="text-xs text-gray-500">Prix</dt>
                      <dd className="mt-0.5 font-bold text-gray-900">{prod.price}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-gray-500">Stock</dt>
                      <dd className="mt-0.5 font-semibold text-gray-700">{prod.stock}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-gray-500">Statut</dt>
                        <dd className="mt-1">
                          <ProductStatusBadge status={prod.status} />
                        </dd>
                    </div>
                  </dl>

                  <div className="mt-3 flex justify-end border-t border-gray-100 pt-3">
                    <ProductActionsMenu
                      product={prod}
                      onView={() => setViewingProduct(prod)}
                      onEdit={() => openEditDialog(prod)}
                      onDelete={() => setDeletingProduct(prod)}
                    />
                  </div>
                </article>
              )) : (
                <div className="rounded-2xl border border-dashed border-gray-200 px-4 py-12 text-center text-sm text-gray-500">
                  Aucun menu ne correspond à ces filtres.
                </div>
              )}
            </div>

            <div className="hidden xl:block">
              <Table className="min-w-[760px]">
                <TableHeader className="bg-gray-50/80 [&_tr]:border-0">
                  <TableRow className="border-0 text-xs font-bold uppercase tracking-wide text-gray-500">
                    <TableHead className="w-[34%] px-4">Menu</TableHead>
                    <TableHead className="px-4">Catégorie</TableHead>
                    <TableHead className="px-4">Prix</TableHead>
                    <TableHead className="px-4">Stock</TableHead>
                    <TableHead className="px-4">Statut</TableHead>
                    <TableHead className="px-4 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pageProducts.length > 0 ? pageProducts.map((prod) => (
                    <TableRow
                      key={prod.id}
                      className="border-0 transition-colors even:bg-gray-50/50 hover:bg-emerald-50/50"
                    >
                      <TableCell className="px-4 py-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <img
                            src={prod.image}
                            alt=""
                            className="h-11 w-11 shrink-0 rounded-xl object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-gray-900">{prod.name}</p>
                            <p className="max-w-[200px] truncate text-xs text-gray-500">{prod.description}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <Badge variant="outline" className={`border-transparent ${prod.categoryColor}`}>
                          {prod.category}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-4 py-3 font-semibold tabular-nums text-gray-900">{prod.price}</TableCell>
                      <TableCell className="px-4 py-3 text-gray-700">{prod.stock}</TableCell>
                      <TableCell className="px-4 py-3">
                        <ProductStatusBadge status={prod.status} />
                      </TableCell>
                      <TableCell className="px-4 py-3 text-right">
                        <ProductActionsMenu
                          product={prod}
                          onView={() => setViewingProduct(prod)}
                          onEdit={() => openEditDialog(prod)}
                          onDelete={() => setDeletingProduct(prod)}
                        />
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow className="border-0">
                      <TableCell colSpan={6} className="h-28 text-center text-sm text-gray-500">
                        Aucun menu ne correspond à ces filtres.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            <div className="mt-5 flex flex-col gap-3 border-t border-gray-100 pt-4 text-sm sm:flex-row sm:items-center sm:justify-between">
              <p className="text-gray-500">
                Affichage de <span className="font-semibold text-gray-700">{firstProductIndex}–{lastProductIndex}</span>
                {" "}sur <span className="font-semibold text-gray-700">{filteredProducts.length}</span> menus
              </p>
              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => setCurrentPage(page - 1)}
                  aria-label="Page précédente"
                >
                  Précédent
                </Button>
                <span className="min-w-[76px] text-center text-xs text-gray-500">
                  Page {page} / {totalPages}
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={page >= totalPages}
                  onClick={() => setCurrentPage(page + 1)}
                  aria-label="Page suivante"
                >
                  Suivant
                </Button>
              </div>
            </div>
        </div>

      </main>

      <AdminActionDialog
        open={editorOpen}
        action={editingProduct ? "edit" : "create"}
        onOpenChange={(open) => {
          setEditorOpen(open);
          if (!open) setEditingProduct(null);
        }}
        title={editingProduct ? "Modifier le menu" : "Ajouter un menu"}
        description="Renseignez les informations qui apparaîtront dans votre catalogue."
        onSubmit={saveProduct}
        confirmLabel={editingProduct ? "Enregistrer les modifications" : "Créer le menu"}
      >
        <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm font-medium text-gray-700">
                Nom du menu
                <Input
                  autoFocus
                  required
                  value={productForm.name}
                  onChange={(event) => setProductForm({ ...productForm, name: event.target.value })}
                  placeholder="Ex. Burger maison"
                  className="bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30"
                />
              </label>
              <label className="space-y-2 text-sm font-medium text-gray-700">
                Catégorie
                <Select
                  value={productForm.category}
                  onValueChange={(value) => {
                    const category = productCategories.find((item) => item === value);
                    if (category) setProductForm({ ...productForm, category });
                  }}
                >
                  <SelectTrigger className="w-full focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
              <label className="space-y-2 text-sm font-medium text-gray-700">
                Prix (FCFA)
                <Input
                  required
                  min="1"
                  step="50"
                  type="number"
                  inputMode="numeric"
                  value={productForm.price}
                  onChange={(event) => setProductForm({ ...productForm, price: event.target.value })}
                  placeholder="4000"
                  className="bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30"
                />
              </label>
              <label className="space-y-2 text-sm font-medium text-gray-700">
                Stock
                <Input
                  value={productForm.stock}
                  onChange={(event) => setProductForm({ ...productForm, stock: event.target.value })}
                  placeholder="Quantité ou « Illimité »"
                  className="bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30"
                />
              </label>
              <label className="space-y-2 text-sm font-medium text-gray-700 sm:col-span-2">
                Description
                <Input
                  required
                  value={productForm.description}
                  onChange={(event) => setProductForm({ ...productForm, description: event.target.value })}
                  placeholder="Décrivez brièvement le menu, ses ingrédients ou sa préparation."
                  className="bg-white focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30"
                />
              </label>
              <label className="space-y-2 text-sm font-medium text-gray-700 sm:col-span-2">
                Disponibilité
                <Select
                  value={productForm.status}
                  onValueChange={(status) => setProductForm({
                    ...productForm,
                    status: status === "Disponible" ? "Disponible" : "Indisponible",
                  })}
                >
                  <SelectTrigger className="w-full focus-visible:border-[#0C3D21] focus-visible:ring-[#0C3D21]/30">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-gray-200 bg-white text-gray-900 shadow-lg">
                    <SelectItem value="Disponible">Disponible</SelectItem>
                    <SelectItem value="Indisponible">Indisponible</SelectItem>
                  </SelectContent>
                </Select>
              </label>
        </div>
      </AdminActionDialog>

      <Dialog
        open={viewingProduct !== null}
        onOpenChange={(open) => {
          if (!open) setViewingProduct(null);
        }}
      >
        <DialogContent className="rounded-2xl border-gray-200 bg-white text-gray-900 shadow-2xl sm:max-w-lg">
          {viewingProduct && (
            <>
              <DialogHeader>
                <DialogTitle>Fiche menu</DialogTitle>
                <DialogDescription>Informations du menu sélectionné.</DialogDescription>
              </DialogHeader>
              <div className="flex items-center gap-4">
                <img
                  src={viewingProduct.image}
                  alt={viewingProduct.name}
                  className="h-20 w-20 rounded-2xl object-cover"
                />
                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-gray-900">{viewingProduct.name}</h3>
                  <p className="mt-1 text-sm text-gray-500">{viewingProduct.description}</p>
                </div>
              </div>
              <dl className="grid grid-cols-2 gap-4 rounded-xl bg-gray-50 p-4 text-sm">
                <div>
                  <dt className="text-gray-500">Catégorie</dt>
                  <dd className="mt-1 font-semibold text-gray-900">{viewingProduct.category}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Prix</dt>
                  <dd className="mt-1 font-semibold text-gray-900">{viewingProduct.price}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Stock</dt>
                  <dd className="mt-1 font-semibold text-gray-900">{viewingProduct.stock}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Disponibilité</dt>
                  <dd className="mt-1"><ProductStatusBadge status={viewingProduct.status} /></dd>
                </div>
              </dl>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setViewingProduct(null)}>
                  Fermer
                </Button>
                <Button
                  type="button"
                  className="bg-[#0C3D21] text-white hover:bg-[#072B17]"
                  onClick={() => {
                    openEditDialog(viewingProduct);
                    setViewingProduct(null);
                  }}
                >
                  <Pencil /> Modifier
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <AdminActionDialog
        action="delete"
        open={deletingProduct !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingProduct(null);
        }}
        title="Supprimer ce menu ?"
        description="Cette action est irréversible."
        onConfirm={deleteProduct}
      >
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {deletingProduct
            ? `« ${deletingProduct.name} » sera retiré de cette liste.`
            : "Le menu sera retiré de cette liste."}
        </p>
      </AdminActionDialog>
    </div>
  );
}

function ProductStatusBadge({ status }: { status: string }) {
  const available = status === "Disponible";

  return (
    <Badge
      variant="outline"
      className={`gap-1.5 border-transparent ${
        available ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${available ? "bg-emerald-500" : "bg-rose-500"}`} />
      {status}
    </Badge>
  );
}

function ProductActionsMenu({
  product,
  onView,
  onEdit,
  onDelete,
}: {
  product: Product;
  onView: () => void;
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
          aria-label={`Actions pour ${product.name}`}
          className="text-gray-500 hover:bg-gray-100 hover:text-gray-900"
        >
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 rounded-xl border-gray-200 bg-white text-gray-900 shadow-xl">
        <DropdownMenuLabel className="max-w-[180px] truncate">{product.name}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={onView}>
          <Eye /> Voir les détails
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={onEdit}
          className="text-emerald-700 focus:bg-emerald-50 focus:text-emerald-800 [&_svg]:text-emerald-700"
        >
          <Pencil /> Modifier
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
