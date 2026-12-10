"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight, Coffee, Search, ShoppingCart, Plus, Minus, Heart,
  Utensils, CupSoda, CakeSlice, Salad, Grid2X2, X, Leaf, Monitor, Menu
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// --- TYPES & DATA (Inchangé) ---
type Category = "Tout" | "Plats" | "Boissons" | "Desserts" | "Accompagnements";
type Product = {
  id: number; name: string; category: Exclude<Category, "Tout">;
  price: number; image: string; description?: string;
};
type CartItem = Product & { quantity: number };

const categories: { name: Category; icon: typeof Grid2X2 }[] = [
  { name: "Tout", icon: Grid2X2 },
  { name: "Plats", icon: Utensils },
  { name: "Boissons", icon: CupSoda },
  { name: "Desserts", icon: CakeSlice },
  { name: "Accompagnements", icon: Salad },
];

const products: Product[] = [
  { id: 1, name: "Poulet braisé", category: "Plats", price: 3500, image: "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?q=80&w=1000&auto=format&fit=crop" },
  { id: 2, name: "Riz sauté", category: "Plats", price: 3000, image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?q=80&w=1000&auto=format&fit=crop" },
  { id: 3, name: "Burger Chic", category: "Plats", price: 4000, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=1000&auto=format&fit=crop" },
  { id: 4, name: "Spaghetti bolo", category: "Plats", price: 3000, image: "https://images.unsplash.com/photo-1622973536968-3ead9e780960?q=80&w=1000&auto=format&fit=crop" },
  { id: 5, name: "Salade poulet", category: "Accompagnements", price: 3500, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=1000&auto=format&fit=crop" },
  { id: 6, name: "Jus d’orange", category: "Boissons", price: 1500, image: "https://images.unsplash.com/photo-1600271886742-f049cd451b02?q=80&w=1000&auto=format&fit=crop" },
];

const PRODUCTS_PER_PAGE = 6;
const formatPrice = (price: number) => `${price.toLocaleString("fr-FR")} FCFA`;

export default function CafeChicOrderingPage() {
  const [activeCategory, setActiveCategory] = useState<Category>("Tout");
  const [isTabletSidebarExpanded, setIsTabletSidebarExpanded] = useState(false);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [cart, setCart] = useState<CartItem[]>([
    { ...products[2], quantity: 1 },
    { ...products[5], quantity: 1 },
    { ...products[4], quantity: 1 },
  ]);
  const [favorites, setFavorites] = useState<number[]>([]);

  const visibleProducts = useMemo(() => products.filter((product) => {
    const matchesCategory = activeCategory === "Tout" || product.category === activeCategory;
    return matchesCategory && product.name.toLowerCase().includes(search.toLowerCase());
  }), [activeCategory, search]);
  const pageCount = Math.max(1, Math.ceil(visibleProducts.length / PRODUCTS_PER_PAGE));
  const paginatedProducts = useMemo(
    () => visibleProducts.slice((currentPage - 1) * PRODUCTS_PER_PAGE, currentPage * PRODUCTS_PER_PAGE),
    [currentPage, visibleProducts]
  );

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  function addToCart(product: Product) {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);
      return existing
        ? current.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...current, { ...product, quantity: 1 }];
    });
  }

  function changeQuantity(id: number, delta: number) {
    setCart((current) => current
      .map((item) => item.id === id ? { ...item, quantity: item.quantity + delta } : item)
      .filter((item) => item.quantity > 0));
  }

  function toggleFavorite(id: number) {
    setFavorites((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  }

  return (
    <>
    <section className="min-h-dvh w-full bg-[#FAF1E4] px-6 py-10 flex md:hidden items-center justify-center">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#E8DCCB] bg-white p-8 text-center shadow-[0_20px_60px_-24px_rgba(12,61,33,0.28)]">
        <div className="absolute -right-12 -top-14 h-36 w-36 rounded-full bg-[#FCE08B]/50" />
        <div className="relative mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0C3D21] text-[#FCE08B] shadow-lg">
          <Monitor size={30} aria-hidden="true" />
        </div>
        <img src="/images/logo.png" alt="Café Chic" className="mx-auto mb-4 h-16 w-auto object-contain" />
        <p className="mb-2 font-title text-xs font-semibold uppercase tracking-[0.2em] text-[#8B3A1A]">
          Une expérience sur grand écran
        </p>
        <h1 className="mb-3 font-serif text-2xl font-bold text-[#0C3D21]">
          Café Chic est disponible sur tablette et ordinateur
        </h1>
        <p className="font-body text-sm leading-6 text-[#635E54]">
          Pour consulter le menu et passer votre commande, ouvrez cette page sur une tablette ou un ordinateur.
        </p>
        <div className="mx-auto mt-6 h-1 w-16 rounded-full bg-[#E69E24]" />
      </div>
    </section>

    {/* CONTENEUR PLEIN ÉCRAN (plus de cadre tablette) */}
    <main className="hidden md:flex min-h-screen w-full bg-[#FAF1E4] relative overflow-hidden">
      
      {/* DÉCORATION : Vague verte en haut à gauche */}
      <svg className="pointer-events-none absolute top-0 left-0 w-[680px] h-[145px] z-10" viewBox="0 0 680 145" fill="none" preserveAspectRatio="none">
        <path d="M0 0 H640 C560 55, 420 118, 210 124 C115 127, 45 120, 0 112 Z" fill="#0C3D21"></path>
        <path d="M0 112 C45 120, 115 127, 210 124 C420 118, 560 55, 640 0" stroke="#E69E24" strokeWidth="3.5" fill="none"></path>
      </svg>

      {/* LOGO CAFÉ CHIC (Utilisez votre image) */}
      <header className="absolute top-4 left-3 xl:left-16 z-20 flex items-center">
        <button
          type="button"
          aria-label={isTabletSidebarExpanded ? "Masquer les noms des catégories" : "Afficher les noms des catégories"}
          aria-controls="expanded-tablet-sidebar"
          aria-expanded={isTabletSidebarExpanded}
          onClick={() => setIsTabletSidebarExpanded((expanded) => !expanded)}
          className="mr-3 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0C3D21] text-white shadow-sm hover:bg-[#072B17] xl:hidden"
        >
          {isTabletSidebarExpanded ? <X size={19} /> : <Menu size={19} />}
        </button>
        {/* Remplacez src par le chemin de votre logo */}
        <img 
          src="/images/logo.png" 
          alt="Café Chic" 
          className="h-[88px] w-auto object-contain drop-shadow-sm" 
        />
        <div className="brand-copy">
          <div className="brand-name">Café Chic</div>
            <div className="brand-subtitle">--CAFÉ · RESTAURANT--</div>
          </div>
      </header>

      {/* BADGE TABLE */}
      <div className="absolute top-6 right-7 z-20">
        <div className="inline-flex items-center gap-2.5 rounded-full bg-[#0C3D21] text-white px-4 xl:px-5 py-1.5 xl:py-2.5 shadow-md">
          <Utensils size={18} />
          <span className="font-title text-sm font-semibold">Table 12</span>
        </div>
      </div>

      {/* SIDEBAR (Gauche) */}
      <aside className="w-16 xl:w-[220px] h-dvh shrink-0 bg-gradient-to-b from-[#0C3D21] via-[#0C3D21] to-[#072B17] text-white flex flex-col justify-between relative z-10">
        <nav aria-label="Catégories" className="pt-40 px-2 xl:px-4 flex flex-col gap-2.5">
          {categories.map(({ name, icon: Icon }) => (
            <button 
              key={name} 
              title={name}
              aria-label={`Afficher la catégorie ${name}`}
              onClick={() => {
                setActiveCategory(name);
                setCurrentPage(1);
              }} 
              className={`w-full rounded-full px-2 xl:px-3 py-2.5 flex items-center justify-center xl:justify-start gap-2 xl:gap-3 transition-all duration-150
                ${activeCategory === name 
                  ? "bg-gradient-to-r from-[#FCE08B] to-[#E69E24] text-[#291800] shadow-md font-semibold" 
                  : "text-white/90 hover:bg-white/10"}`}
            >
              <span className="w-7 h-7 flex items-center justify-center shrink-0">
                <Icon size={21} />
              </span>
              <span className="hidden xl:inline font-body text-sm">{name}</span>
            </button>
          ))}
        </nav>
      </aside>

      {isTabletSidebarExpanded && (
        <>
          <button
            type="button"
            aria-label="Fermer le menu des catégories"
            onClick={() => setIsTabletSidebarExpanded(false)}
            className="absolute inset-0 z-40 bg-black/25 xl:hidden"
          />
          <aside
            id="expanded-tablet-sidebar"
            className="absolute inset-y-0 left-0 z-50 flex w-72 flex-col bg-gradient-to-b from-[#0C3D21] via-[#0C3D21] to-[#072B17] text-white shadow-2xl xl:hidden"
          >
            <div className="flex h-[128px] shrink-0 items-center gap-3 px-3">
              <button
                type="button"
                aria-label="Masquer les noms des catégories"
                onClick={() => setIsTabletSidebarExpanded(false)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
              >
                <X size={19} />
              </button>
              <img src="/images/logo.png" alt="" className="h-14 w-auto object-contain" />
              <div className="min-w-0">
                <p className="font-serif text-lg font-bold">Café Chic</p>
                <p className="font-body text-[9px] font-semibold tracking-wider">CAFÉ · RESTAURANT</p>
              </div>
            </div>
            <nav aria-label="Catégories" className="flex flex-col gap-2.5 px-4">
              {categories.map(({ name, icon: Icon }) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => {
                    setActiveCategory(name);
                    setCurrentPage(1);
                    setIsTabletSidebarExpanded(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-full px-3 py-2.5 text-left transition-all duration-150 ${
                    activeCategory === name
                      ? "bg-gradient-to-r from-[#FCE08B] to-[#E69E24] text-[#291800] shadow-md font-semibold"
                      : "text-white/90 hover:bg-white/10"
                  }`}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center">
                    <Icon size={21} />
                  </span>
                  <span className="font-body text-sm">{name}</span>
                </button>
              ))}
            </nav>
          </aside>
        </>
      )}

      {/* CONTENU PRINCIPAL (Centre) */}
      <main className="h-dvh min-h-0 min-w-0 flex-1 flex flex-col overflow-hidden pt-[128px] pb-7 px-3 xl:px-7 relative z-10">
        {/* Header Menu */}
        <div className="flex items-center justify-between gap-2 mb-3 mt-4 xl:gap-4 xl:mb-5">
          <div className="relative inline-flex items-center">
            <h1 className="font-serif italic text-3xl xl:text-4xl font-bold text-[#0C3D21]">Notre menu</h1>
            <svg className="absolute -bottom-2 left-0 w-[112px] xl:w-[165px] h-3 text-[#E69E24] pointer-events-none" viewBox="0 0 165 12" fill="none">
              <path d="M2 8 C55 3, 115 2, 162 5" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round"></path>
            </svg>
            <span className="absolute -top-2 -right-6 xl:-right-8 text-xl xl:text-2xl text-[#E69E24] font-bold">✦</span>
          </div>

          <form className="flex items-center gap-2 rounded-full bg-white px-3 py-1 xl:px-4 xl:py-2 shadow-sm border border-gray-200 w-[200px] xl:w-[250px]">
            <Search size={18} className="text-[#0C3D21]" />
            <Input 
              placeholder="Rechercher un plat..." 
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="h-8 xl:h-9 w-full bg-transparent border-none p-0 text-sm placeholder:text-gray-400 focus-visible:ring-0 shadow-none"
            />
            {search && <button type="button" onClick={() => {
              setSearch("");
              setCurrentPage(1);
            }}><X size={14} /></button>}
          </form>
        </div>

        {/* Grille de plats */}
        <section className="grid grid-cols-2 overflow-y-auto content-start xl:grid-cols-3 gap-5 items-stretch min-h-0 flex-1">
          {paginatedProducts.map((product) => (
            <article key={product.id} className="rounded-xl bg-white p-2.5 shadow-[0_8px_24px_-4px_rgba(26,36,30,0.08)] flex flex-col items-center text-center h-full justify-between transition-transform hover:-translate-y-1">
              <div className="relative w-full h-[142px] rounded-md overflow-hidden mb-2.5 bg-gray-100">
                <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                <button 
                  onClick={() => toggleFavorite(product.id)} 
                  className="absolute top-2 right-2 inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/95 text-gray-600 shadow-sm hover:scale-105 transition-transform"
                >
                  <Heart size={18} fill={favorites.includes(product.id) ? "#E57D1E" : "none"} className={favorites.includes(product.id) ? "text-[#E57D1E]" : ""} />
                </button>
              </div>
              <div className="flex flex-col items-center gap-1.5 w-full px-2">
                <h2 className="font-title text-base font-semibold text-gray-800">{product.name}</h2>
                <span className="inline-block rounded-full bg-[#FCE08B] text-[#291800] px-3.5 py-0.5 font-label text-sm font-semibold tabular-nums">
                  {formatPrice(product.price)}
                </span>
              </div>
              <footer className="w-full px-2 pt-2.5 pb-1">
                <Button 
                  onClick={() => addToCart(product)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0C3D21] text-white px-4 py-2 font-label text-sm hover:bg-[#072B17]"
                >
                  Ajouter <Plus size={16} />
                </Button>
              </footer>
            </article>
          ))}
          {paginatedProducts.length === 0 && (
            <p className="col-span-full py-8 text-center text-[#635E54]">Aucun plat trouvé.</p>
          )}
        </section>
        <nav aria-label="Pagination des plats" className="shrink-0 flex items-center justify-between gap-2 border-t border-[#CDC5B9] py-3">
          <button
            type="button"
            onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
            disabled={currentPage === 1}
            className="rounded-full bg-white px-3 py-2 text-sm text-[#0C3D21] shadow-sm disabled:cursor-not-allowed disabled:opacity-40"
          >
            Précédent
          </button>
          <span className="text-center text-xs sm:text-sm text-[#635E54]">
            Page {currentPage} sur {pageCount} · {visibleProducts.length} produits
          </span>
          <button
            type="button"
            onClick={() => setCurrentPage((page) => Math.min(pageCount, page + 1))}
            disabled={currentPage === pageCount}
            className="rounded-full bg-white px-3 py-2 text-sm text-[#0C3D21] shadow-sm disabled:cursor-not-allowed disabled:opacity-40"
          >
            Suivant
          </button>
        </nav>
      </main>

           {/* 8. PANIER (Droite) */}
      {/* La hauteur est fixée pour prendre tout l'écran disponible sous le header */}
      <aside className="w-[280px] xl:w-[332px] shrink-0 pt-[128px] pb-7 pr-3 xl:pr-7 relative z-20 flex flex-col h-[36rem]">
        
        {/* Conteneur du panier : prend toute la hauteur restante, overflow-hidden pour couper le contenu */}
        <div className="min-h-0 rounded-xl bg-[#FAF6F0] p-3 xl:p-5 shadow-[0_12px_32px_-8px_rgba(26,36,30,0.12)] flex flex-col flex-1 overflow-hidden border border-white/50">
          
          {/* HEADER DU PANIER (Fixe) */}
          <div className="flex items-center gap-2 xl:gap-3 pb-3 xl:pb-4 border-b border-gray-300/50 shrink-0">
            <div className="relative inline-flex items-center justify-center text-[#0C3D21]">
              <ShoppingCart size={24} className="xl:h-7 xl:w-7" />
              <span className="absolute -top-1.5 -right-2 w-5 h-5 rounded-full bg-[#FCE08B] text-[#291800] text-xs font-bold flex items-center justify-center shadow-sm">
                {count}
              </span>
            </div>
            <h2 className="font-serif italic text-lg xl:text-2xl font-bold text-gray-800">Mon panier</h2>
          </div>

          {/* LISTE DES ARTICLES (Scrollable) */}
          {/* flex-1 permet de prendre l'espace au milieu, overflow-y-auto permet le scroll */}
          <div className="min-h-0 flex-1 overflow-y-auto pr-1 mt-2 custom-scrollbar">
            <ul className="flex flex-col divide-y divide-gray-200">
              {cart.map((item) => (
                <li key={item.id} className="py-3 xl:py-3.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <img src={item.image} alt={item.name} className="w-12 h-12 xl:w-14 rounded-md object-cover shrink-0" />
                    <div className="flex flex-col min-w-0">
                      <span className="font-title text-xs xl:text-sm font-semibold text-gray-800 truncate">{item.name}</span>
                      <span className="font-label text-xs xl:text-sm text-[#8B3A1A] tabular-nums">{formatPrice(item.price)}</span>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 xl:gap-2 rounded-full bg-[#F3EFE8] px-2 xl:px-2.5 py-1 shrink-0">
                    <button onClick={() => changeQuantity(item.id, -1)} className="text-[#0C3D21] font-bold text-sm leading-none px-0.5"><Minus size={14} /></button>
                    <span className="font-label text-sm text-gray-800 tabular-nums w-4 text-center">{item.quantity}</span>
                    <button onClick={() => changeQuantity(item.id, 1)} className="text-[#0C3D21] font-bold text-sm leading-none px-0.5"><Plus size={14} /></button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* FOOTER DU PANIER (Total + Bouton) (Fixe) */}
          <div className="pt-3 xl:pt-4 border-t border-gray-300/50 flex flex-col gap-3 xl:gap-4 shrink-0 mt-2">
            <div className="flex items-center justify-between">
              <span className="font-title text-sm xl:text-base font-semibold text-gray-800">Total</span>
              <span className="font-serif italic text-xl xl:text-2xl font-bold text-gray-800 tabular-nums">{formatPrice(total)}</span>
            </div>
            <Button className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0C3D21] text-white px-3 xl:px-5 py-2.5 xl:py-3 font-label text-sm xl:text-base shadow-sm hover:bg-[#072B17]">
              Valider la commande <ArrowRight size={18} />
            </Button>
          </div>
          
        </div>
      </aside>

      {/* DÉCORATION BAS DROITE (Vague verte) */}
      <div className="pointer-events-none absolute bottom-0 right-0 w-[380px] h-[110px] z-0 overflow-hidden">
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 340 96" fill="none" preserveAspectRatio="none">
          <path d="M340 96 H20 C110 72, 235 42, 340 6 Z" fill="#0C3D21"></path>
          <path d="M20 96 C110 72, 235 42, 340 6" stroke="#E69E24" strokeWidth="3.5" fill="none"></path>
        </svg>
      </div>

    </main>
    </>
  );
}