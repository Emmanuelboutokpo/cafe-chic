"use client";

import React, { useState } from "react";
import {
  Home, Utensils, Box, BookOpen, Truck, Receipt, Users, BarChart3,
  Settings, Bell, Calendar, ChevronDown, Crown, Store, UserCog,
  Layers, Scale, CreditCard, Percent, Database, Sliders, ChevronRight,
  Upload, Trash2, Pencil, Phone, Mail, MapPin, Coins, Clock, Globe,
  RotateCcw, Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

// --- DONNÉES DES SOUS-MENUS ---
const settingsMenu = [
  { id: "general", label: "Informations générales", desc: "Restaurant, contact, localisation", icon: Store, active: true },
  { id: "users", label: "Utilisateurs et accès", desc: "Comptes, rôles et permissions", icon: UserCog },
  { id: "categories", label: "Catégories", desc: "Produits, ingrédients, dépenses...", icon: Layers },
  { id: "units", label: "Unités de mesure", desc: "kg, g, L, cl, pièce, bundle...", icon: Scale },
  { id: "payments", label: "Paiements", desc: "Modes de paiement et caisse", icon: CreditCard },
  { id: "taxes", label: "Taxes", desc: "TVA et autres taxes", icon: Percent },
  { id: "notifications", label: "Notifications", desc: "Alertes de stock, commandes, etc.", icon: Bell },
  { id: "backup", label: "Sauvegarde & données", desc: "Export, import et réinitialisation", icon: Database },
  { id: "other", label: "Autres paramètres", desc: "Langue, fuseau horaire, apparence", icon: Sliders },
];

const weekDays = [
  { day: "Lundi", open: "08:00", close: "22:00", enabled: true },
  { day: "Mardi", open: "08:00", close: "22:00", enabled: true },
  { day: "Mercredi", open: "08:00", close: "22:00", enabled: true },
  { day: "Jeudi", open: "08:00", close: "22:00", enabled: true },
  { day: "Vendredi", open: "08:00", close: "23:00", enabled: true },
  { day: "Samedi", open: "08:00", close: "23:00", enabled: true },
  { day: "Dimanche", open: "", close: "", enabled: false },
];

export default function AdminParametresPage() {
  const [activeSection, setActiveSection] = useState("general");
  const [days, setDays] = useState(weekDays);

  const toggleDay = (index: number) => {
    setDays(days.map((d, i) => i === index ? { ...d, enabled: !d.enabled } : d));
  };

  return (
    <div className="min-h-screen w-full min-w-0 bg-[#FCF8F2] flex font-body text-[#1A241E] antialiased">
      
      <AdminSidebar activePage="parametres" />

      {/* ================= CONTENU PRINCIPAL ================= */}
      <main className="min-w-0 flex-1 overflow-y-auto min-h-screen p-4 pt-20 sm:px-6 md:pt-8 xl:p-8">
        
        {/* Header Top */}
        <header className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="p-2.5 bg-[#0C3D21] rounded-xl text-white mt-1 shadow-sm">
              <Settings size={24} />
            </div>
            <div>
              <h2 className="text-3xl font-serif italic font-bold text-gray-900">Paramètres</h2>
              <p className="text-gray-500 mt-0.5 text-sm">Configurez votre restaurant, vos utilisateurs et le fonctionnement de l'application.</p>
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

        {/* LAYOUT PRINCIPAL : Menu paramètres (Gauche) + Formulaire (Droite) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          
          {/* Colonne Gauche : Sous-menus (4 colonnes) */}
          <div className="xl:col-span-4 space-y-2.5">
            {settingsMenu.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center justify-between p-3.5 rounded-2xl transition-all border text-left
                    ${isActive 
                      ? "bg-[#E8F5E9] border-green-200 shadow-sm" 
                      : "bg-white border-gray-100 hover:bg-gray-50"}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${isActive ? "bg-white text-[#0C3D21]" : "bg-gray-50 text-gray-600"}`}>
                      <Icon size={18} />
                    </div>
                    <div>
                      <p className={`font-bold text-sm ${isActive ? "text-[#0C3D21]" : "text-gray-900"}`}>{item.label}</p>
                      <p className="text-[11px] text-gray-500">{item.desc}</p>
                    </div>
                  </div>
                  <ChevronRight size={16} className={isActive ? "text-[#0C3D21]" : "text-gray-400"} />
                </button>
              );
            })}
          </div>

          {/* Colonne Droite : Formulaire (8 colonnes) */}
          <div className="xl:col-span-8 bg-white rounded-3xl p-6 shadow-sm border border-gray-100 space-y-6">
            
            {/* Titre section */}
            <div className="flex items-center gap-2 border-b border-gray-100 pb-4">
              <Store size={22} className="text-[#0C3D21]" />
              <h3 className="font-bold text-xl text-gray-900">Informations générales</h3>
            </div>

            {/* Bloc Logo */}
            <div className="flex flex-col sm:flex-row items-center gap-6 bg-[#FAF7F2] p-4 rounded-2xl border border-gray-100">
              <div className="relative w-32 h-32 rounded-2xl bg-[#0C3D21] flex flex-col items-center justify-center text-white shadow-md shrink-0 overflow-hidden">
                <div className="w-12 h-12 rounded-full bg-[#F59E0B] flex items-center justify-center mb-1">
                  <Store size={24} className="text-white" />
                </div>
                <span className="font-serif text-lg font-bold">Café Chic</span>
                <span className="text-[7px] tracking-widest uppercase opacity-80">Café · Restaurant</span>
                <button className="absolute bottom-2 right-2 p-1.5 bg-white text-gray-800 rounded-full shadow">
                  <Pencil size={12} />
                </button>
              </div>

              <div className="flex-1 text-center sm:text-left">
                <h4 className="font-bold text-base text-gray-900">Logo du restaurant</h4>
                <p className="text-xs text-gray-500 mt-0.5 mb-3">Format : JPG, PNG (max. 2 Mo)</p>
                <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                  <Button variant="outline" className="rounded-xl border-gray-300 text-gray-700 font-semibold text-xs h-9 px-4">
                    <Upload size={14} className="mr-1.5" /> Changer le logo
                  </Button>
                  <Button variant="outline" className="rounded-xl border-red-200 text-red-600 hover:bg-red-50 font-semibold text-xs h-9 px-4">
                    <Trash2 size={14} className="mr-1.5" /> Supprimer
                  </Button>
                </div>
              </div>
            </div>

            {/* Détails du restaurant */}
            <div className="space-y-4">
              <h4 className="font-bold text-base text-gray-900 flex items-center gap-2">
                <Store size={18} className="text-[#0C3D21]" /> Détails du restaurant
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Nom du restaurant <span className="text-red-500">*</span></label>
                  <Input defaultValue="Café Chic" className="bg-[#FAF7F2] border-gray-200 rounded-xl h-10 text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Type d'établissement <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <select className="w-full bg-[#FAF7F2] border border-gray-200 rounded-xl h-10 px-3 text-xs font-medium text-gray-800 appearance-none">
                      <option>Café – Restaurant</option>
                      <option>Restaurant</option>
                      <option>Café</option>
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Description</label>
                <textarea 
                  rows={2}
                  defaultValue="Café Chic, votre espace convivial pour savourer des plats délicieux, des boissons fraîches et des desserts maison."
                  className="w-full bg-[#FAF7F2] border border-gray-200 rounded-xl p-3 text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#0C3D21]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Téléphone</label>
                  <div className="relative">
                    <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <Input defaultValue="+229 97 12 34 56" className="pl-8 bg-[#FAF7F2] border-gray-200 rounded-xl h-10 text-xs" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Email</label>
                  <div className="relative">
                    <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <Input defaultValue="contact@cafechic.bj" className="pl-8 bg-[#FAF7F2] border-gray-200 rounded-xl h-10 text-xs" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Adresse</label>
                <div className="relative">
                  <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <Input defaultValue="Godomey, Abomey-Calavi, Bénin" className="pl-8 bg-[#FAF7F2] border-gray-200 rounded-xl h-10 text-xs" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Devise <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <Coins size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <select className="w-full bg-[#FAF7F2] border border-gray-200 rounded-xl h-10 pl-8 pr-3 text-xs font-medium text-gray-800 appearance-none">
                      <option>FCFA (XOF)</option>
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Fuseau horaire <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <Clock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <select className="w-full bg-[#FAF7F2] border border-gray-200 rounded-xl h-10 pl-8 pr-3 text-xs font-medium text-gray-800 appearance-none">
                      <option>(GMT+1) Afrique de l'Ouest</option>
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Langue <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <Globe size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <select className="w-full bg-[#FAF7F2] border border-gray-200 rounded-xl h-10 pl-8 pr-3 text-xs font-medium text-gray-800 appearance-none">
                      <option>Français</option>
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>
                </div>
              </div>
            </div>

            {/* Horaires d'ouverture */}
            <div className="space-y-4 pt-2 border-t border-gray-100">
              <h4 className="font-bold text-base text-gray-900 flex items-center gap-2">
                <Clock size={18} className="text-[#0C3D21]" /> Horaires d'ouverture
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
                {days.map((d, idx) => (
                  <div key={d.day} className="flex items-center justify-between gap-2 text-xs">
                    {/* Switch + Jour */}
                    <button 
                      onClick={() => toggleDay(idx)}
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors shrink-0 ${d.enabled ? "bg-[#0C3D21]" : "bg-gray-300"}`}
                    >
                      <span className={`block w-4 h-4 rounded-full bg-white transition-transform ${d.enabled ? "translate-x-4" : "translate-x-0"}`}></span>
                    </button>
                    <span className="font-semibold text-gray-700 w-16">{d.day}</span>

                    {d.enabled ? (
                      <div className="flex items-center gap-1.5 flex-1 justify-end">
                        <div className="bg-[#FAF7F2] border border-gray-200 rounded-lg px-2 py-1 flex items-center gap-1 text-[11px] font-semibold text-gray-800">
                          <Clock size={11} className="text-gray-400" /> {d.open}
                        </div>
                        <span className="text-gray-400">–</span>
                        <div className="bg-[#FAF7F2] border border-gray-200 rounded-lg px-2 py-1 flex items-center gap-1 text-[11px] font-semibold text-gray-800">
                          <Clock size={11} className="text-gray-400" /> {d.close}
                        </div>
                      </div>
                    ) : (
                      <div className="flex-1 text-right">
                        <span className="bg-gray-100 text-gray-400 px-3 py-1 rounded-lg text-[11px] font-semibold">Fermé</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Boutons Footer */}
            <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-4">
              <Button variant="outline" className="rounded-xl border-gray-300 text-gray-700 font-bold text-xs h-11 px-5">
                <RotateCcw size={15} className="mr-2" /> Annuler les modifications
              </Button>
              <Button className="rounded-xl bg-[#0C3D21] hover:bg-[#072B17] text-white font-bold text-xs h-11 px-6">
                <Check size={16} className="mr-2" /> Enregistrer les paramètres
              </Button>
            </div>

          </div>
        </div>

      </main>
    </div>
  );
}
