"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { CartItem } from '@/lib/cafe-order';
import React from 'react';

interface ThermalTicketProps {
  cart: CartItem[];
  total: number;
  orderNumber?: string;
  tableNumber?: string;
  serverName?: string;
}

export const ThermalTicket = ({
  cart,
  total,
  orderNumber = "CC-00287",
  tableNumber = "12",
  serverName = "Koffi",
}: ThermalTicketProps) => {

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const now = new Date();

  const dateString = new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
    .format(now)
    .replace(",", " – ");

  const amountReceived = 10000;
  const change = amountReceived - total;

  if (!mounted) return null;

  return createPortal(
    <div
      id="thermal-ticket"
      className="hidden w-[72mm] bg-white text-black font-mono text-[11px] leading-tight"
    > 
      {/* --- EN-TÊTE --- */}
      <div className="text-center mb-4 pt-2">
        {/* Logo Textuel stylisé */}
        <div className="font-serif italic text-3xl font-bold mb-1 flex items-center justify-center gap-2">
          {/* Petite icône tasse SVG */}
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 8h1a4 4 0 1 1 0 8h-1"></path>
            <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"></path>
            <line x1="6" y1="2" x2="6" y2="4"></line>
            <line x1="10" y1="2" x2="10" y2="4"></line>
            <line x1="14" y1="2" x2="14" y2="4"></line>
          </svg>
          Café Chic
        </div>
        <div className="text-[9px] uppercase tracking-[0.2em] font-bold mb-3">Café • Restaurant</div>
        
        <div className="flex flex-col items-center gap-1 text-[10px] text-gray-800">
          <div className="flex items-center gap-1.5">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
            <span>Hêvié Dossounou, Abomey-Calavi, Bénin</span>
          </div>
          <div className="flex items-center gap-1.5 text-center px-4 text-[9px] italic text-gray-600">
            <span>2ᵉ von à gauche après l'église Origigi, vers Tori</span>
          </div>
          <div className="flex items-center gap-1.5 mt-1">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            <span>+229 01 96 73 49 79</span>
          </div>
        </div>
      </div>

      <div className="border-t-2 border-dashed border-gray-400 my-2 w-11/12 mx-auto"></div>

      {/* --- TITRE --- */}
      <div className="text-center font-bold text-lg mb-1 tracking-widest">TICKET DE CAISSE</div>
      <div className="border-b-2 border-black w-3/4 mx-auto mb-3"></div>

      {/* --- INFOS COMMANDE --- */}
      <div className="grid grid-cols-2 gap-x-2 gap-y-1 mb-2 px-1 text-[11px]">
        <div>Commande : <span className="font-bold">{orderNumber}</span></div>
        <div className="flex items-center justify-end gap-1">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4"/></svg>
          Table : <span className="font-bold">{tableNumber}</span>
        </div>
        <div>Date : {dateString}</div>
        <div className="flex items-center justify-end gap-1">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          Serveur : {serverName}
        </div>
      </div>

      <div className="border-t-2 border-dashed border-gray-400 my-2 w-11/12 mx-auto"></div>

      {/* --- TABLEAU ARTICLES --- */}
      <div className="flex font-bold bg-gray-200 px-1 py-1 mb-1 text-[11px]">
        <div className="flex-1">Produit</div>
        <div className="w-8 text-center">Qté</div>
        <div className="w-20 text-right">Montant</div>
      </div>
      
      <div className="flex flex-col mb-2 px-1">
        {cart.map((item, index) => (
          <div key={index} className="flex mb-1.5 text-[11px]">
            <div className="flex-1 truncate pr-2">{item.name}</div>
            <div className="w-8 text-center">{item.quantity}</div>
            <div className="w-20 text-right">{(item.price * item.quantity).toLocaleString('fr-FR')} FCFA</div>
          </div>
        ))}
      </div>

      <div className="border-t-2 border-dashed border-gray-400 my-2 w-11/12 mx-auto"></div>

      {/* --- TOTAL (Mis en valeur) --- */}
      <div className="bg-black text-white px-2 py-1.5 font-bold text-sm mb-3 flex justify-between items-center mx-1">
        <span>Total à payer</span>
        <span>{total.toLocaleString('fr-FR')} FCFA</span>
      </div>

      {/* --- DETAILS PAIEMENT --- */}
      <div className="flex flex-col gap-1.5 text-[10px] mb-3 px-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>
            <span>Mode de paiement :</span>
          </div>
          <span className="font-bold">Espèces</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="20" height="12" x="2" y="6" rx="2"/><path d="M12 6v12"/></svg>
            <span>Montant reçu :</span>
          </div>
          <span>{amountReceived.toLocaleString('fr-FR')} FCFA</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M7 16V4m0 0L3 8m4-4 4 4M17 8v12m0 0 4-4m-4 4-4-4"/></svg>
            <span>Monnaie rendue :</span>
          </div>
          <span>{change > 0 ? change.toLocaleString('fr-FR') + ' FCFA' : '0 FCFA'}</span>
        </div>
      </div>

      <div className="border-t-2 border-dashed border-gray-400 my-2 w-11/12 mx-auto"></div>

      {/* --- FOOTER --- */}
      <div className="text-center px-2">
        <div className="flex items-center justify-center gap-2 mb-1">
          <span className="text-gray-400">↘</span>
          <div className="italic text-xl font-serif">Merci !</div>
          <span className="text-gray-400">↙</span>
        </div>
        <div className="text-[10px] text-gray-700">Pour votre confiance.</div>
        <div className="text-[10px] text-gray-700 mb-4">À très bientôt chez Café Chic !</div>
        
        {/* Faux Code-barres en CSS */}
        <div className="h-12 w-4/5 mx-auto bg-[repeating-linear-gradient(90deg,#000,#000_2px,transparent_2px,transparent_4px,#000_4px,#000_5px,transparent_5px,transparent_8px)] mb-1"></div>
        <div className="text-xs font-bold tracking-widest">{orderNumber}</div>
      </div>

      {/* Marge de fin pour déchirer le ticket */}
      <div className="h-6"></div>
    </div>,
    document.body
  );
};