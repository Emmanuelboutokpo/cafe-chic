
"use client";

import {
  Check,
  FileText,
  Armchair,
  ShoppingBag,
  Info,
  Printer,
  Home,
  Coffee,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatPrice, type CartItem } from "@/lib/cafe-order";
import { ThermalTicket } from "./ThermalTicket";

type SuccessPageProps = {
  cart: CartItem[];
  total: number;
  onBack: () => void;
};

export default function SuccessPage({
  cart,
  total,
  onBack,
}: SuccessPageProps) {
  return (
    <main
      className="relative min-h-dvh w-full overflow-x-hidden bg-[#FAF1E4] font-body text-[#1A241E] antialiased"
      style={{
        backgroundImage: "url('/images/cafe-chic-bg.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
      }}
    >
      {/* Voile crème pour préserver la lisibilité */}
      <div className="pointer-events-none fixed inset-0 bg-[#FFF8ED]/30" />

      {/* HEADER VERT AVEC COURBE DORÉE */}
      <svg
        className="pointer-events-none absolute left-0 top-0 z-10 h-[150px] w-[627px] max-w-[70vw]"
        viewBox="0 0 680 165"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M0 0 H680 C590 45 510 115 330 145 C180 170 65 155 0 140 Z"
          fill="#0C3D21"
        />
        <path
          d="M0 140 C65 155 180 170 330 145 C510 115 590 45 680 0"
          stroke="#E69E24"
          strokeWidth="4"
          fill="none"
        />
      </svg>

      {/* LOGO */}
          <header className="absolute top-4 left-14 z-20 flex items-center">
              <img src="/images/logo.png" alt="Café Chic" className="h-[90px] w-auto object-contain drop-shadow-sm" />
                 <div className="brand-copy">
          <div className="brand-name">Café Chic</div>
            <div className="brand-subtitle">--CAFÉ · RESTAURANT--</div>
          </div>
            </header>

      {/* TABLE */}
      <div className="absolute right-5 top-7 z-20 sm:right-10">
        <div className="flex items-center gap-3 rounded-full bg-[#0C3D21] px-4 py-2.5 text-white shadow-lg sm:px-6">
          <Armchair size={21} />
          <span className="font-title text-sm font-bold sm:text-lg">
            Table 12
          </span>
        </div>
      </div>

      {/* CONTENU PRINCIPAL */}
      <section className="relative z-20 mx-auto flex w-[80%] max-w-[900px] flex-col items-center px-4 pb-32 pt-[155px] sm:px-8 sm:pt-[175px]">

        {/* CONFIRMATION */}
         <div className="relative mb-1 shrink-0">
             {/* Cercle Vert */}
              <div className="w-18 h-18 bg-[#0A6D36] rounded-full flex items-center justify-center shadow-lg relative z-10 border-2 border-white/20">
                <Check size={30} className="text-white" strokeWidth={3} />
              </div>
            </div>

        <h1 className="text-center font-serif text-4xl font-bold italic text-[#0C3D21]">
          Commande confirmée !
        </h1>

        <p className="mt-2 max-w-xl text-center text-base font-medium leading-snug text-[#292929]">
          Votre commande a bien été enregistrée
          <br className="hidden sm:block" />
          et transmise à la cuisine.
        </p>

        {/* NUMÉRO DE COMMANDE ET TABLE */}
        <div className="mt-5 flex w-full items-center justify-center gap-5 rounded-[28px] border border-[#DDEBCF] bg-[#E8F2D5]/95 py-2 shadow-sm">

          <div className="flex items-center gap-3">
            <FileText
              size={40}
              strokeWidth={1.8}
              className="shrink-0 text-[#0C3D21]"
            />

            <div>
              <p className="text-xs font-bold text-[#163B20] sm:text-lg">
                N° de commande
              </p>
              <span className="mt-1 inline-block rounded-full bg-[#F8C900] px-4 py-1 text-base font-extrabold text-[#211A00] sm:text-xl">
                CC-0287
              </span>
            </div>
          </div>

          <div className="h-14 w-px bg-[#A7B89A]" />

          <div className="flex items-center gap-3">
            <Armchair
              size={40}
              strokeWidth={1.8}
              className="shrink-0 text-[#0C3D21]"
            />

            <div>
              <p className="text-xs font-bold text-[#163B20]">
                Table
              </p>
              <span className="text-xl font-extrabold text-[#0C3D21]">
                12
              </span>
            </div>
          </div>
        </div>

        {/* RÉCAPITULATIF */}
        <div className="mt-5 w-full rounded-[32px] border border-white bg-white/95 p-4 shadow-[0_12px_35px_-10px_rgba(26,36,30,0.18)] sm:p-7">

          <div className="mb-3 flex items-center gap-3 border-b border-[#EAE1D5] pb-3">
            <ShoppingBag
              size={34}
              className="text-[#0C3D21]"
            />

            <h2 className="font-title text-lg font-bold text-[#0C3D21]">
              Récapitulatif de votre commande
            </h2>
          </div>

          <div className="divide-y divide-[#E6DCCD]">
            {cart.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 py-2"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-10 w-10 shrink-0 rounded-xl object-cover sm:h-[40px] sm:w-[40px]"
                  />

                  <span className="truncate font-title font-bold text-[#252525] text-lg">
                    {item.name}
                  </span>
                </div>

                <span className="shrink-0 font-bold text-[#242424] text-lg">
                  × {item.quantity}
                </span>

                <span className="min-w-[105px] shrink-0 text-right font-serif font-bold italic text-[#8B2E19] sm:min-w-[155px] text-xl">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* TOTAL */}
          <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-[#E8F2D5] px-2 py-2">
            <span className="font-title font-bold text-[#172819] text-xl">
              Total à payer
            </span>

            <span className="rounded-full bg-[#075C24] px-2 py-2 font-serif text-base font-bold italic text-white shadow-md">
              {formatPrice(total)}
            </span>
          </div>
        </div>

        {/* INFORMATION */}
        <div className="mt-5 flex w-full items-center justify-center gap-3 rounded-2xl border border-[#D8B98E] bg-[#FFF2DC]/95 px-2 py-3 text-center">
          <Info
            size={30}
            className="shrink-0 text-[#0C3D21]"
          />

          <p className="font-medium text-[#292929] text-lg">
            Votre commande sera préparée et servie à votre table.
          </p>
        </div>

        {/* ACTIONS */}
        <div className="mt-6 flex w-full flex-col gap-3 sm:flex-row sm:gap-5">

          <Button
            type="button"
            onClick={() => window.print()}
            className="h-10 flex-1 rounded-full bg-[#00651E] text-base font-bold italic text-white shadow-lg hover:bg-[#004D18]"
          >
            <Printer size={30} className="mr-3" />
            Imprimer mon ticket
          </Button>

          <Button
            type="button"
            onClick={onBack}
            variant="outline"
            className="h-10 flex-1 rounded-full border-2 border-[#0C3D21] bg-white/30 text-base font-bold text-[#0C3D21] hover:bg-[#0C3D21] hover:text-white"
          >
            <Home size={30} className="mr-3" />
            Retour au menu
          </Button>
        </div>

        {/* MESSAGE DE FIN */}
        <div className="mt-8 flex items-center justify-center gap-3 text-center font-serif text-base font-bold italic text-[#0C3D21] sm:text-2xl">
          <span className="h-[2px] w-8 bg-[#E69E24] sm:w-14" />
          Merci de votre visite chez Café Chic !
          <span className="h-[2px] w-8 bg-[#E69E24] sm:w-14" />
        </div>

        <Coffee
          size={35}
          className="mt-3 text-[#E69E24]"
        />
      </section>

      {/* VAGUE VERTE ET DORÉE EN BAS */}
      <div className="pointer-events-none absolute bottom-0 left-0 z-10 h-[95px] w-full">
        <svg
          className="h-full w-full"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M0 55 C180 10 300 100 550 100 C850 100 1020 70 1200 25 C1320 0 1390 10 1440 0 V120 H0 Z"
            fill="#0C3D21"
          />

          <path
            d="M0 55 C180 10 300 100 550 100 C850 100 1020 70 1200 25 C1320 0 1390 10 1440 0"
            stroke="#E69E24"
            strokeWidth="5"
            fill="none"
          />
        </svg>
      </div>
      
       <ThermalTicket 
          cart={cart} 
          total={total} 
          orderNumber="CC-0287" 
          tableNumber="12" 
          serverName="Koffi" 
        />
    </main>
  );
}
