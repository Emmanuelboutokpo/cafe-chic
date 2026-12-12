"use client";

import { useState } from "react";
import {
  Bell, Check, ChevronLeft, ChevronRight, Receipt, Utensils, X, FileText,
  CalendarDays
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// --- DONNÉES MOCKÉES ---
type OrderStatus = "Nouveau" | "En service" | "Servi";
type Order = {
  id: string;
  table: string;
  time: string;
  itemsCount: number;
  status: OrderStatus;
  items: { name: string; price: number; qty: number; image: string }[];
  total: number;
};

const initialOrders: Order[] = [
  {
    id: "CC-0287",
    table: "Table 12",
    time: "Il y a 1 min",
    itemsCount: 3,
    status: "Nouveau",
    total: 9000,
    items: [
      { name: "Burger Chic", price: 4000, qty: 1, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=200&auto=format&fit=crop" },
      { name: "Jus d’orange", price: 1500, qty: 1, image: "https://images.unsplash.com/photo-1600271886742-f049cd451b02?q=80&w=200&auto=format&fit=crop" },
      { name: "Salade poulet", price: 3500, qty: 1, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=200&auto=format&fit=crop" },
    ],
  },
  {
    id: "CC-0286",
    table: "Table 05",
    time: "Il y a 3 min",
    itemsCount: 2,
    status: "Nouveau",
    total: 6500,
    items: [
      { name: "Poulet braisé", price: 3500, qty: 1, image: "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?q=80&w=200&auto=format&fit=crop" },
      { name: "Riz sauté", price: 3000, qty: 1, image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?q=80&w=200&auto=format&fit=crop" },
    ],
  },
  {
    id: "CC-0285",
    table: "Table 08",
    time: "Il y a 5 min",
    itemsCount: 4,
    status: "Nouveau",
    total: 12000,
    items: [],
  },
];

const formatPrice = (price: number) => `${price.toLocaleString("fr-FR")} FCFA`;
const ORDERS_PER_PAGE = 25;

export default function ServeurDashboard() {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"Nouvelles" | "En service" | "Servies">("Nouvelles");
  const [currentPage, setCurrentPage] = useState(1);

  // Actions sur les commandes
  const handleAccept = (id: string) => {
    setOrders((current) => current.map(o => o.id === id ? { ...o, status: "En service" } : o));
    setActiveTab("En service"); // Bascule automatiquement vers l'onglet en service
    setCurrentPage(1);
  };

  const handleRefuse = (id: string) => {
    setOrders((current) => current.filter(o => o.id !== id));
    setSelectedOrderId(null);
    setCurrentPage(1);
  };

  const handleMarkServed = (id: string) => {
    setOrders((current) => current.map(o => o.id === id ? { ...o, status: "Servi" } : o));
    setActiveTab("Servies");
    setCurrentPage(1);
  };

  // Filtrage selon l'onglet actif
  const filteredOrders = orders.filter(o => {
    if (activeTab === "Nouvelles") return o.status === "Nouveau";
    if (activeTab === "En service") return o.status === "En service";
    return o.status === "Servi";
  });
  const pageCount = Math.max(1, Math.ceil(filteredOrders.length / ORDERS_PER_PAGE));
  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * ORDERS_PER_PAGE,
    currentPage * ORDERS_PER_PAGE
  );
  const firstVisibleOrder = filteredOrders.length === 0 ? 0 : (currentPage - 1) * ORDERS_PER_PAGE + 1;
  const lastVisibleOrder = Math.min(currentPage * ORDERS_PER_PAGE, filteredOrders.length);
  const selectedOrder = orders.find((order) => order.id === selectedOrderId);

  return (
    <div className="min-h-screen w-full bg-[#FAF1E4] relative flex overflow-hidden font-body text-[#1A241E] antialiased">

      {/* --- CONTENU PRINCIPAL --- */}
      <main className="flex-1 flex flex-col relative z-10 h-screen overflow-hidden">
        
        {/* Header Top */}
        <header className="flex justify-between items-center px-8 py-6 shrink-0">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white rounded-full shadow-sm text-[#0C3D21]">
              <Utensils size={28} />
            </div>
            <div>
              <h2 className="font-serif italic text-3xl font-bold text-[#0C3D21]">Commandes reçues</h2>
              <p className="text-gray-500 text-sm">Nouvelles commandes des clients</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="relative p-3 bg-white rounded-full shadow-sm text-gray-600 hover:text-[#0C3D21]">
              <Bell size={22} />
              <span className="absolute top-2 right-2 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="flex items-center gap-2 rounded-full bg-white px-3 py-1.5 shadow-sm">
              <img
                src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop"
                alt=""
                className="h-9 w-9 rounded-full border-2 border-[#0C3D21] object-cover"
              />
              <div className="leading-tight">
                <p className="text-sm font-bold text-gray-800">Koffi A.</p>
                <p className="text-[10px] text-gray-500">Serveur</p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-full bg-[#0C3D21] px-4 py-3 text-sm font-semibold text-white shadow-sm">
              <CalendarDays size={16} className="text-[#F3C766]" />
              Lun. 08 Déc. 2026
            </div>
          </div>
        </header>

        {/* Filtres de statut */}
        <div className="mb-5 flex shrink-0 justify-center px-8">
          <div className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-2xl border border-[#E8DCCB] bg-white p-1.5 shadow-sm">
            {(["Nouvelles", "En service", "Servies"] as const).map((tab) => {
              const count = orders.filter((order) => {
                if (tab === "Nouvelles") return order.status === "Nouveau";
                if (tab === "En service") return order.status === "En service";
                return order.status === "Servi";
              }).length;
              return (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  setCurrentPage(1);
                }}
                aria-pressed={activeTab === tab}
                className={`flex shrink-0 items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
                  activeTab === tab
                    ? "bg-[#0C3D21] text-white shadow-sm"
                    : "text-gray-600 hover:bg-[#FAF6F0] hover:text-[#0C3D21]"
                }`}
              >
                {tab}
                <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                  activeTab === tab ? "bg-white/15 text-white" : "bg-gray-100 text-gray-600"
                }`}>
                  {count}
                </span>
              </button>
              );
            })}
          </div>
        </div>

        {/* Liste des commandes */}
        <div className="flex min-h-0 flex-1 overflow-hidden px-8 pb-6">
          <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-inset ring-[#E8DCCB]">
            <div className="flex items-center justify-between border-b border-[#F1ECE5] px-5 py-4">
              <div>
                <h3 className="font-semibold text-gray-900">Commandes</h3>
                <p className="mt-0.5 text-xs text-gray-500">Sélectionnez une commande pour afficher ses détails</p>
              </div>
              <span className="rounded-full bg-[#F3EFE8] px-3 py-1 text-xs font-semibold text-[#0C3D21]">
                {filteredOrders.length} résultat{filteredOrders.length === 1 ? "" : "s"}
              </span>
            </div>
            <div className="min-h-0 flex-1 overflow-auto custom-scrollbar">
              {filteredOrders.length > 0 ? (
                <Table className="min-w-[680px] border-separate border-spacing-0">
                  <TableHeader className="sticky top-0 z-10 bg-[#FAF6F0] [&_tr]:!border-0">
                    <TableRow className="!border-0 bg-[#FAF6F0] hover:bg-[#FAF6F0]">
                      <TableHead className="pl-5 text-[11px] font-semibold uppercase tracking-wide text-[#746C60]">Commande</TableHead>
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wide text-[#746C60]">Table</TableHead>
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wide text-[#746C60]">Heure</TableHead>
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wide text-[#746C60]">Articles</TableHead>
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wide text-[#746C60]">Statut</TableHead>
                      <TableHead className="pr-5 text-right text-[11px] font-semibold uppercase tracking-wide text-[#746C60]">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedOrders.map((order) => (
                      <TableRow
                        key={order.id}
                        tabIndex={0}
                        aria-haspopup="dialog"
                        aria-selected={selectedOrderId === order.id}
                        onClick={() => setSelectedOrderId(order.id)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            setSelectedOrderId(order.id);
                          }
                        }}
                        className={`!border-0 cursor-pointer focus-visible:outline focus-visible:outline-inset focus-visible:outline-[#0C3D21] ${
                          selectedOrderId === order.id
                            ? "bg-[#FCE08B]/20 hover:bg-[#FCE08B]/30"
                            : "odd:bg-white even:bg-[#FCFAF7] hover:bg-[#FFF8E8]"
                        }`}
                      >
                        <TableCell className="py-4 pl-5 font-semibold text-[#0C3D21]">{order.id}</TableCell>
                        <TableCell className="py-4 text-gray-700">{order.table}</TableCell>
                        <TableCell className="py-4 text-gray-600">{order.time}</TableCell>
                        <TableCell className="py-4 text-gray-600">{order.itemsCount}</TableCell>
                        <TableCell>
                          <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            order.status === "Nouveau"
                              ? "bg-red-50 text-red-700"
                              : order.status === "En service"
                                ? "bg-blue-50 text-blue-700"
                                : "bg-green-50 text-green-700"
                          }`}>
                            {order.status}
                          </span>
                        </TableCell>
                        <TableCell className="py-4 pr-5 text-right font-semibold text-[#0C3D21]">
                          {formatPrice(order.total)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="flex h-full min-h-36 items-center justify-center px-6 text-center text-sm text-gray-500">
                  Aucune commande dans cette catégorie.
                </div>
              )}
            </div>
            <div className="flex shrink-0 items-center justify-between gap-4 border-t border-[#F1ECE5] bg-white px-5 py-3">
              <p className="text-xs text-gray-500">
                {firstVisibleOrder}–{lastVisibleOrder} sur {filteredOrders.length} commande{filteredOrders.length === 1 ? "" : "s"}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Page précédente"
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  disabled={currentPage === 1}
                  className="inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm font-medium text-gray-700 transition-colors hover:bg-[#F3EFE8] disabled:cursor-not-allowed disabled:opacity-40"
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
                  className="inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm font-medium text-gray-700 transition-colors hover:bg-[#F3EFE8] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Suivant
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </section>
        </div>

      </main>
      <Dialog
        open={selectedOrder !== undefined}
        onOpenChange={(open) => {
          if (!open) setSelectedOrderId(null);
        }}
      >
        {selectedOrder && (
          <DialogContent className="max-h-[85vh] overflow-y-auto rounded-2xl border-[#E8DCCB] bg-white p-0 sm:max-w-2xl">
            <div>
              <DialogHeader className="border-b border-gray-100 px-6 py-5 pr-14 text-left">
                <div className="flex items-start gap-4">
                  <div className="rounded-xl bg-green-50 p-3 text-[#0C3D21]">
                    <FileText size={24} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <DialogTitle className="font-serif text-2xl font-bold text-gray-900">
                      Commande {selectedOrder.id}
                    </DialogTitle>
                    <DialogDescription className="mt-1 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 font-medium text-gray-700">
                        <Utensils size={13} /> {selectedOrder.table}
                      </span>
                      <span>· Reçue {selectedOrder.time.toLowerCase()}</span>
                    </DialogDescription>
                  </div>
                  <span className={`mt-1 shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                    selectedOrder.status === "Nouveau"
                      ? "bg-red-50 text-red-700"
                      : selectedOrder.status === "En service"
                        ? "bg-blue-50 text-blue-700"
                        : "bg-green-50 text-green-700"
                  }`}>
                    {selectedOrder.status}
                  </span>
                </div>
              </DialogHeader>

              <div className="px-6 py-5">
                <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-800">
                  <Receipt size={17} /> Articles commandés
                </h3>
                <div className="divide-y divide-gray-100">
                  {selectedOrder.items.map((item, index) => (
                    <div key={`${selectedOrder.id}-${item.name}-${index}`} className="flex items-center gap-3 py-3">
                      <img src={item.image} alt="" className="h-12 w-12 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-gray-900">{item.name}</p>
                        <p className="text-sm text-gray-500">{formatPrice(item.price)} × {item.qty}</p>
                      </div>
                      <span className="shrink-0 font-semibold text-gray-800">
                        {formatPrice(item.price * item.qty)}
                      </span>
                    </div>
                  ))}
                  {selectedOrder.items.length === 0 && (
                    <p className="py-5 text-center text-sm text-gray-500">
                      Détails non disponibles pour cette commande mockée.
                    </p>
                  )}
                </div>
              </div>

              <div className="border-t border-gray-100 bg-[#FAF6F0] px-6 py-5">
                <div className="flex items-center justify-between rounded-xl bg-white p-4 shadow-sm">
                  <span className="font-semibold text-gray-800">Total de la commande</span>
                  <span className="rounded-full bg-[#0C3D21] px-5 py-2 font-bold text-white tabular-nums">
                    {formatPrice(selectedOrder.total)}
                  </span>
                </div>
                <DialogFooter className="mt-4 gap-3 sm:flex-row">
                  <Button
                    onClick={() => handleRefuse(selectedOrder.id)}
                    variant="outline"
                    className="rounded-xl border-gray-300 text-gray-700 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  >
                    <X size={18} className="mr-2" /> Refuser
                  </Button>
                  {selectedOrder.status === "Nouveau" && (
                    <Button
                      onClick={() => handleAccept(selectedOrder.id)}
                      variant="outline"
                      className="rounded-xl border-[#0C3D21] text-[#0C3D21] hover:bg-green-50"
                    >
                      <Check size={18} className="mr-2" /> Accuser réception
                    </Button>
                  )}
                  {(selectedOrder.status === "En service" || selectedOrder.status === "Nouveau") && (
                    <Button
                      onClick={() => handleMarkServed(selectedOrder.id)}
                      className="rounded-xl bg-[#0C3D21] text-white hover:bg-[#072B17]"
                    >
                      <Utensils size={18} className="mr-2" /> Marquer servi
                    </Button>
                  )}
                </DialogFooter>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}