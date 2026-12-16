"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Clock,
  History,
  LogOut,
  Menu,
  Monitor,
  PanelLeftClose,
  Receipt,
  Utensils,
} from "lucide-react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { LogoutButton } from "@/components/auth/LogoutButton";

const serviceNavigation = [
  { label: "Commandes", href: "/service", icon: Receipt, badge: "3" },
  { label: "Tables", href: "/service/tables", icon: Utensils, badge: "12" },
  { label: "Service en cours", href: "/service/service-en-cours", icon: Clock, badge: "3" },
  { label: "Historique", href: "/service/historique", icon: History },
];

export default function UserLayout({ children }: { children: React.ReactNode }) {
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const pathname = usePathname();

  return (
    <RoleGuard role="server">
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
            <div className="mx-auto mt-6 bg-cover bg-center bg-no-repeat h-1 w-16 rounded-full bg-[#E69E24]" />
          </div>
        </section>
    
    <div className="relative min-h-dvh bg-[#FAF1E4] font-body text-[#1A241E] antialiased md:flex">
      <div className="relative z-30 hidden w-16 shrink-0 md:block xl:w-[260px]">
        <aside
          className={`h-full flex-col justify-between bg-gradient-to-b from-[#0C3D21] via-[#0C3D21] to-[#072B17] text-white ${
            sidebarExpanded
              ? "absolute inset-y-0 left-0 z-50 flex w-[260px] shadow-2xl xl:relative xl:z-30 xl:w-full xl:shadow-none"
              : "relative flex w-full xl:w-full"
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
            <h1 className={`font-serif text-2xl font-bold tracking-wide ${sidebarExpanded ? "" : "hidden xl:block"}`}>
              Café Chic
            </h1>
            <p className={`text-[10px] uppercase tracking-widest text-gray-300 ${sidebarExpanded ? "" : "hidden xl:block"}`}>
              Café · Restaurant
            </p>
          </div>

          <nav
            aria-label="Navigation du service"
            className={`mt-6 space-y-2 ${sidebarExpanded ? "px-4" : "px-2 xl:px-4"} xl:mt-8`}
          >
            <div className={`mb-3 flex ${sidebarExpanded ? "justify-end" : "justify-center"} xl:hidden`}>
              <button
                type="button"
                onClick={() => setSidebarExpanded((expanded) => !expanded)}
                aria-label={sidebarExpanded ? "Masquer les noms du menu" : "Afficher les noms du menu"}
                aria-controls="service-navigation-menu"
                aria-expanded={sidebarExpanded}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-white hover:bg-white/10"
              >
                {sidebarExpanded ? <PanelLeftClose size={20} /> : <Menu size={20} />}
              </button>
            </div>
            <div id="service-navigation-menu" className="space-y-2">
            {serviceNavigation.map(({ label, href, icon: Icon, badge }) => {
              const isActive = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  title={sidebarExpanded ? undefined : label}
                  className={`flex w-full items-center justify-between rounded-xl px-4 py-3 transition-colors ${
                    isActive
                      ? "bg-gradient-to-r from-[#FCE08B] to-[#E69E24] font-semibold text-[#291800] shadow-md"
                      : "text-gray-300 hover:bg-white/10 hover:text-white"
                  } ${sidebarExpanded ? "gap-3" : "justify-center px-2 xl:justify-between xl:px-4"}`}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <Icon size={20} className="shrink-0" />
                    <span className={sidebarExpanded ? "truncate" : "hidden xl:inline"}>
                      {label}
                    </span>
                  </span>
                  {badge && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                        isActive
                          ? "bg-[#0C3D21] text-white"
                          : "bg-white/15 text-white"
                      } ${sidebarExpanded ? "" : "hidden xl:inline-flex"}`}
                    >
                      {badge}
                    </span>
                  )}
                </Link>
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

      <div className="min-w-0 flex-1" onClick={() => setSidebarExpanded(false)}>
        {children}
      </div>
    </div>
    </>
    </RoleGuard>
  );
}
