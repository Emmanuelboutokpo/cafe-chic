"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  BookOpen,
  Box,
  Crown,
  Home,
  LogOut,
  Menu,
  PanelLeftClose,
  Receipt,
  Settings,
  Truck,
  Utensils,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { LogoutButton } from "@/components/auth/LogoutButton";

type AdminPage =
  | "dashboard"
  | "produits"
  | "stocks"
  | "recettes"
  | "achats"
  | "depenses"
  | "personnel"
  | "rapports"
  | "parametres";

const navigationItems: {
  label: string;
  href?: string;
  page: AdminPage;
  icon: LucideIcon;
}[] = [
  { label: "Dashboard", href: "/admin", page: "dashboard", icon: Home },
  { label: "Produits et menus", href: "/admin/produits", page: "produits", icon: Utensils },
  { label: "Stocks", href: "/admin/stocks", page: "stocks", icon: Box },
  { label: "Recettes", href: "/admin/recettes", page: "recettes", icon: BookOpen },
  {
    label: "Achats & Approvisionnement",
    href: "/admin/achats",
    page: "achats",
    icon: Truck,
  },
  { label: "Dépenses", href: "/admin/depenses", page: "depenses", icon: Receipt },
  { label: "Personnel", href: "/admin/personnel", page: "personnel", icon: Users },
  { label: "Rapports & Statistiques", href: "/admin/rapports", page: "rapports", icon: BarChart3 },
  { label: "Paramètres", href: "/admin/parametres", page: "parametres", icon: Settings },
];

export function AdminSidebar({ activePage }: { activePage: AdminPage }) {
  const [sidebarExpanded, setSidebarExpanded] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setSidebarExpanded((expanded) => !expanded)}
        aria-label={sidebarExpanded ? "Masquer le menu" : "Afficher le menu"}
        aria-controls="admin-navigation-menu"
        aria-expanded={sidebarExpanded}
        className="fixed left-4 top-4 z-[60] inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0C3D21] text-white shadow-lg hover:bg-[#072B17] md:hidden"
      >
        {sidebarExpanded ? <PanelLeftClose size={20} /> : <Menu size={20} />}
      </button>

      {sidebarExpanded && (
        <button
          type="button"
          aria-label="Fermer le menu"
          onClick={() => setSidebarExpanded(false)}
          className="fixed inset-0 z-40 bg-black/40 xl:hidden"
        />
      )}

      <div
        className={`relative shrink-0 ${
          sidebarExpanded
            ? "z-50 block w-0 md:w-16 xl:w-[280px]"
            : "z-30 hidden md:block md:w-16 xl:w-[280px]"
        }`}
      >
        <aside
          className={`h-full flex-col justify-between bg-gradient-to-b from-[#0C3D21] via-[#0C3D21] to-[#072B17] text-white ${
            sidebarExpanded
              ? "fixed inset-y-0 left-0 z-50 flex w-[280px] shadow-2xl md:absolute md:w-[260px] xl:relative xl:z-30 xl:w-full xl:shadow-none"
              : "relative hidden w-full md:flex xl:w-full"
          }`}
        >
          <div>
            <div className="flex flex-col items-center px-2 pt-6 text-center md:px-1 xl:px-6 xl:pt-8">
              <img
                src="/images/logo.png"
                alt="Café Chic"
                className={`mb-3 object-contain ${
                  sidebarExpanded ? "h-16 w-auto" : "h-10 w-10 xl:h-16 xl:w-auto"
                }`}
              />
              <h1
                className={`font-serif text-2xl font-bold tracking-wide ${
                  sidebarExpanded ? "" : "hidden xl:block"
                }`}
              >
                Café Chic
              </h1>
              <p
                className={`text-[10px] uppercase tracking-widest text-gray-300 ${
                  sidebarExpanded ? "" : "hidden xl:block"
                }`}
              >
                Café · Restaurant
              </p>
            </div>

            <div className={`mx-2 mt-6 xl:mx-6 ${sidebarExpanded ? "" : "hidden xl:block"}`}>
              <div className="flex items-center justify-center gap-2 rounded-full border border-green-800 bg-[#1A5A36]/80 px-4 py-1.5 text-sm font-semibold shadow-inner">
                <Crown size={16} className="shrink-0 text-[#FCE08B]" />
                <span className={sidebarExpanded ? "" : "hidden xl:inline"}>
                  Espace Administrateur
                </span>
              </div>
            </div>

            <nav
              aria-label="Navigation administrateur"
              className={`mt-6 space-y-2 ${
                sidebarExpanded ? "px-4" : "px-2 xl:px-4"
              } xl:mt-8`}
            >
              <div
                className={`mb-3 hidden justify-end md:flex xl:hidden ${
                  sidebarExpanded ? "" : "md:justify-center"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSidebarExpanded((expanded) => !expanded)}
                  aria-label={
                    sidebarExpanded ? "Masquer les noms du menu" : "Afficher les noms du menu"
                  }
                  aria-controls="admin-navigation-menu"
                  aria-expanded={sidebarExpanded}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-white hover:bg-white/10"
                >
                  {sidebarExpanded ? <PanelLeftClose size={20} /> : <Menu size={20} />}
                </button>
              </div>
              <div id="admin-navigation-menu" className="space-y-2">
                {navigationItems.map(({ label, href, page, icon: Icon }) => {
                  const isActive = activePage === page;
                  const itemClassName = `flex w-full items-center justify-between rounded-xl px-4 py-3 transition-colors ${
                    isActive
                      ? "bg-gradient-to-r from-[#FCE08B] to-[#E69E24] font-semibold text-[#291800] shadow-md"
                      : "text-gray-300 hover:bg-white/10 hover:text-white"
                  } ${
                    sidebarExpanded
                      ? "gap-3"
                      : "justify-center px-2 xl:justify-between xl:px-4"
                  }`;

                  const content = (
                    <span className="flex min-w-0 items-center gap-3">
                      <Icon size={20} className="shrink-0" />
                      <span className={sidebarExpanded ? "truncate" : "hidden xl:inline"}>
                        {label}
                      </span>
                    </span>
                  );

                  return href ? (
                    <Link
                      key={page}
                      href={href}
                      aria-current={isActive ? "page" : undefined}
                      title={sidebarExpanded ? undefined : label}
                      onClick={() => setSidebarExpanded(false)}
                      className={itemClassName}
                    >
                      {content}
                    </Link>
                  ) : (
                    <button
                      key={page}
                      type="button"
                      title={sidebarExpanded ? undefined : label}
                      className={itemClassName}
                    >
                      {content}
                    </button>
                  );
                })}
              </div>
            </nav>
          </div>
          <div className={`relative pb-6 ${sidebarExpanded ? "px-4" : "px-2 xl:px-4"}`}>
                    <LogoutButton
                      title={sidebarExpanded ? undefined : "Déconnexion"}
                      className={`relative z-10 h-12 w-full rounded-xl border-gray-500 bg-transparent text-white hover:bg-white/10 hover:text-white ${
                        sidebarExpanded ? "justify-start gap-3" : "justify-center px-0 xl:justify-start xl:gap-3"
                      }`}
                    >
                      <LogOut size={18} />
                      <span className={sidebarExpanded ? "" : "hidden xl:inline"}>Déconnexion</span>
                    </LogoutButton>
                  </div>
        </aside>
      </div>
    </>
  );
}
