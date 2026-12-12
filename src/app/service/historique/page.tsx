"use client";

import { useState } from "react";
import {
  Bell, ChevronLeft, ChevronRight, History, Utensils, Receipt, FileText, 
  Search, CheckCircle2, Download,
  CalendarDays
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// --- DONNÉES MOCKÉES (Historique) ---
type Order = {
  id: string;
  table: string;
  date: string;
  time: string;
  itemsCount: number;
  paymentMethod: "Espèces" | "Mobile Money";
  items: { name: string; price: number; qty: number; image: string }[];
  total: number;
};

const historicalOrders: Order[] = [
  {
    id: "CC-0281",
    table: "Table 12",
    date: "08 Déc. 2026",
    time: "08:30",
    itemsCount: 3,
    paymentMethod: "Mobile Money",
    total: 9000,
    items: [
      { name: "Burger Chic", price: 4000, qty: 1, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=200&auto=format&fit=crop" },
      { name: "Jus d’orange", price: 1500, qty: 1, image: "https://images.unsplash.com/photo-1600271886742-f049cd451b02?q=80&w=200&auto=format&fit=crop" },
      { name: "Salade poulet", price: 3500, qty: 1, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=200&auto=format&fit=crop" },
    ],
  },
  {
    id: "CC-0280",
    table: "Table 05",
    date: "08 Déc. 2026",
    time: "08:15",
    itemsCount: 2,
    paymentMethod: "Espèces",
    total: 6500,
    items: [
      { name: "Poulet braisé", price: 3500, qty: 1, image: "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?q=80&w=200&auto=format&fit=crop" },
      { name: "Riz sauté", price: 3000, qty: 1, image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?q=80&w=200&auto=format&fit=crop" },
    ],
  },
  {
    id: "CC-0279",
    table: "Table 08",
    date: "07 Déc. 2026",
    time: "19:45",
    itemsCount: 4,
    paymentMethod: "Mobile Money",
    total: 12000,
    items: [
      { name: "Spaghetti bolo", price: 3000, qty: 2, image: "https://images.unsplash.com/photo-1622973536968-3ead9e780960?q=80&w=200&auto=format&fit=crop" },
      { name: "Burger Chic", price: 4000, qty: 1, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=200&auto=format&fit=crop" },
      { name: "Jus d’orange", price: 2000, qty: 1, image: "https://images.unsplash.com/photo-1600271886742-f049cd451b02?q=80&w=200&auto=format&fit=crop" },
    ],
  },
];

const formatPrice = (price: number) => `${price.toLocaleString("fr-FR")} FCFA`;
const ORDERS_PER_PAGE = 25;

export default function Historique() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  // Filtrage de la recherche (par ID ou par Table)
  const filteredOrders = historicalOrders.filter(
    (o) => 
      o.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
      o.table.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const pageCount = Math.max(1, Math.ceil(filteredOrders.length / ORDERS_PER_PAGE));
  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * ORDERS_PER_PAGE,
    currentPage * ORDERS_PER_PAGE
  );
  const firstVisibleOrder = filteredOrders.length === 0 ? 0 : (currentPage - 1) * ORDERS_PER_PAGE + 1;
  const lastVisibleOrder = Math.min(currentPage * ORDERS_PER_PAGE, filteredOrders.length);
  const selectedOrder = historicalOrders.find((order) => order.id === selectedOrderId);

  return (
    <div className="min-h-screen w-full bg-[#FAF1E4] relative flex overflow-hidden font-body text-[#1A241E] antialiased">

      {/* --- CONTENU PRINCIPAL --- */}
      <main className="flex-1 flex flex-col relative z-10 h-screen overflow-hidden">
        
        {/* Header Top */}
        <header className="flex justify-between items-center px-8 py-6 shrink-0">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white rounded-full shadow-sm text-[#0C3D21]">
              <History size={28} />
            </div>
            <div>
              <h2 className="font-serif italic text-3xl font-bold text-[#0C3D21]">Historique</h2>
              <p className="text-gray-500 text-sm">Retrouvez toutes les commandes passées</p>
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

        {/* Barre d'outils : Recherche + Export */}
        <div className="mb-5 flex shrink-0 items-center justify-center gap-3 px-8">
          <div className="relative w-full max-w-[36rem]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <Input 
              placeholder="Rechercher par n° commande ou table..." 
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="h-11 rounded-xl border-[#E8DCCB] bg-white pl-10 shadow-sm focus-visible:ring-[#0C3D21]"
            />
          </div>
          <Button variant="outline" className="h-11 shrink-0 rounded-xl border-[#E8DCCB] bg-white text-gray-700 shadow-sm hover:bg-[#FAF6F0]">
            <Download size={18} className="mr-2" /> Exporter
          </Button>
        </div>

        {/* Liste des commandes archivées */}
        <div className="flex min-h-0 flex-1 overflow-hidden px-8 pb-6">
          <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-inset ring-[#E8DCCB]">
            <div className="flex items-center justify-between border-b border-[#F1ECE5] px-5 py-4">
              <div>
                <h3 className="font-semibold text-gray-900">Commandes archivées</h3>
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
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wide text-[#746C60]">Date</TableHead>
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wide text-[#746C60]">Articles</TableHead>
                      <TableHead className="text-[11px] font-semibold uppercase tracking-wide text-[#746C60]">Paiement</TableHead>
                      <TableHead className="pr-5 text-right text-[11px] font-semibold uppercase tracking-wide text-[#746C60]">Montant</TableHead>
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
                        <TableCell className="py-4 text-gray-600">{order.date} · {order.time}</TableCell>
                        <TableCell className="py-4 text-gray-600">{order.itemsCount}</TableCell>
                        <TableCell>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
                            <CheckCircle2 size={12} /> {order.paymentMethod}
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
                  Aucune commande trouvée.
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
                  <div className="rounded-xl bg-green-50 p-3 text-green-700">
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
                      <span>· {selectedOrder.date} à {selectedOrder.time}</span>
                    </DialogDescription>
                  </div>
                  <span className="mt-1 shrink-0 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                    Payé
                  </span>
                </div>
              </DialogHeader>

              <div className="px-6 py-5">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="flex items-center gap-2 font-semibold text-gray-800">
                    <Receipt size={17} /> Articles commandés
                  </h3>
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                    {selectedOrder.paymentMethod}
                  </span>
                </div>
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
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-gray-100 bg-[#FAF6F0] px-6 py-5">
                <div>
                  <p className="text-sm text-gray-500">Total réglé</p>
                  <p className="mt-1 text-xl font-bold text-[#0C3D21] tabular-nums">
                    {formatPrice(selectedOrder.total)}
                  </p>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline" className="rounded-xl border-[#CDC5B9]">
                      Fermer
                    </Button>
                  </DialogClose>
                </DialogFooter>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}