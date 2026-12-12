"use client";

import {
  formatPrice,
  type CartItem,
  type PaymentMethod,
} from "@/lib/cafe-order";
import {
  ArrowLeft,
  Utensils,
  CreditCard,
  Banknote,
  Smartphone,
  CheckCircle2,
  Phone,
  Info,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";

type PaymentsProps = {
  cart: CartItem[];
  total: number;
  paymentMethod: PaymentMethod;
  onPaymentMethodChange: (method: PaymentMethod) => void;
  onBack: () => void;
  onPaymentComplete: () => void;
};

export default function Payments({
  cart,
  total,
  paymentMethod,
  onPaymentMethodChange,
  onBack,
  onPaymentComplete,
}: PaymentsProps) {
  return (
    <main
      className="h-dvh w-full relative overflow-hidden flex font-body text-[#1A241E] antialiased"
      style={{
        backgroundImage: "url('/images/cafe-chic-bg.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Décors de fond (Vagues, Logo, etc.) */}
      <svg
        className="pointer-events-none absolute top-0 left-0 w-[680px] h-[145px] z-10"
        viewBox="0 0 680 145"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M0 0 H640 C560 55, 420 118, 210 124 C115 127, 45 120, 0 112 Z"
          fill="#0C3D21"
        ></path>
        <path
          d="M0 112 C45 120, 115 127, 210 124 C420 118, 560 55, 640 0"
          stroke="#E69E24"
          strokeWidth="3.5"
          fill="none"
        ></path>
      </svg>

      <header className="absolute top-4 left-14 z-20 flex items-center">
        <img
          src="/images/logo.png"
          alt="Café Chic"
          className="h-[90px] w-auto object-contain drop-shadow-sm"
        />
        <div className="brand-copy">
          <div className="brand-name">Café Chic</div>
          <div className="brand-subtitle">--CAFÉ · RESTAURANT--</div>
        </div>
      </header>

      <div className="absolute top-6 right-7 z-20">
        <div className="inline-flex items-center gap-2.5 rounded-full bg-[#0C3D21] text-white px-5 py-2.5 shadow-md">
          <Utensils size={18} />
          <span className="font-title text-sm font-semibold tracking-wide">
            Table 12
          </span>
        </div>
      </div>

      {/* Contenu Paiement */}
      <div className="w-full h-[88%] lg:h-[96%] min-h-0 max-w-6xl mx-auto px-3 md:px-4 lg:px-6 pt-[175px] lg:pt-[140px] pb-4 flex flex-col md:flex-row gap-3 lg:gap-5 relative z-20 overflow-hidden">
        {/* Colonne Gauche : Addition */}
        <section
          aria-labelledby="order-summary-title"
          className="w-full min-h-0 md:w-[38%] lg:w-[350px] shrink-0 flex flex-col"
        >
          <div className="bg-[#FAF1E4] rounded-3xl p-3 lg:p-5 shadow-[0_8px_24px_-4px_rgba(26,36,30,0.08)] border border-white/60 h-[88%] lg:h-[96%] flex flex-col overflow-hidden">
            {/* Header Addition (Fixe) */}
            <div className="shrink-0">
              <div className="flex items-center gap-2 lg:gap-3 mb-2 lg:mb-4">
                <div className="p-1.5 lg:p-2 bg-white/70 rounded-xl text-[#0C3D21]">
                  <CheckCircle2 size={20} />
                </div>
                <h2
                  id="order-summary-title"
                  className="font-serif italic text-lg lg:text-2xl font-bold text-[#0C3D21]"
                >
                  Mon addition
                </h2>
              </div>

              <div className="flex justify-between items-center mb-2 lg:mb-4 text-xs lg:text-sm">
                <span className="text-gray-500">Commande n°</span>
                <span className="bg-[#FCE08B] text-[#291800] px-3 py-1 rounded-full font-bold">
                  CC-0287
                </span>
              </div>
            </div>

            {/* Liste des plats (Scrollable) */}
            <div className="min-h-0 flex-1 overflow-y-auto space-y-2 lg:space-y-3 pr-1 custom-scrollbar">
              {cart.map((item) => (
                <div key={item.id} className="flex gap-3">
                  <img
                    src={item.image}
                    alt=""
                    className="w-10 h-10 lg:w-14 lg:h-14 rounded-lg object-cover shrink-0"
                  />
                  <div className="flex-1 flex flex-col justify-center min-w-0">
                    <span className="font-title text-xs lg:text-sm font-bold text-gray-800 truncate">
                      {item.name}
                    </span>
                    <span className="font-label text-xs lg:text-sm text-[#8B3A1A] font-semibold">
                      {formatPrice(item.price)}
                    </span>
                  </div>
                  <div className="flex items-center text-xs lg:text-sm font-bold text-gray-600 shrink-0">
                    x {item.quantity}
                  </div>
                </div>
              ))}
            </div>

            {/* Footer Total (Fixe) */}
            <div className="pt-3 lg:pt-4 mt-2 lg:mt-4 border-t border-[#CDC5B9] shrink-0">
              <div className="flex justify-between items-center">
                <span className="font-title text-sm lg:text-lg font-bold text-gray-800">
                  Total à payer
                </span>
                <span className="bg-[#FCE08B] text-[#291800] px-3 lg:px-4 py-1.5 lg:py-2 rounded-full font-serif italic text-base lg:text-xl font-bold tabular-nums">
                  {formatPrice(total)}
                </span>
              </div>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="payment-title"
          className="min-h-0 min-w-0 flex-1"
        >
          <div className="bg-[#FAF1E4] border border-white/60 rounded-3xl p-3 lg:p-5 shadow-[0_8px_24px_-4px_rgba(26,36,30,0.08)] h-full min-h-0 flex flex-col gap-2 lg:gap-4 overflow-hidden">
            <div className="shrink-0 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h1
                  id="payment-title"
                  className="font-serif italic text-xl lg:text-3xl font-bold text-[#0C3D21] mb-0.5 lg:mb-1 flex items-center gap-2 lg:gap-3"
                >
                  <CreditCard size={22} /> Paiement
                </h1>
                <p className="text-gray-500 font-body text-[11px] lg:text-sm">
                  Choisissez votre moyen de paiement
                </p>
              </div>
              <Button
                type="button"
                onClick={onBack}
                className="h-9 shrink-0 rounded-full bg-[#E69E24] px-3 text-xs font-bold text-[#291800] shadow-sm hover:bg-[#D98D16] lg:h-10 lg:px-4 lg:text-sm"
              >
                <ArrowLeft size={16} />
                Retour au menu
              </Button>
            </div>

            {/* Choix du mode de paiement */}
            <div className="grid grid-cols-2 gap-2 lg:gap-3 shrink-0">
              <button
                onClick={() => onPaymentMethodChange("cash")}
                className={`p-2.5 lg:p-3 rounded-xl lg:rounded-2xl flex flex-col items-start gap-1 lg:gap-1.5 border-2 transition-all text-left
                        ${paymentMethod === "cash" ? "border-[#0C3D21] bg-[#0C3D21] text-white" : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"}`}
              >
                <div className="flex justify-between w-full items-center">
                  <Banknote size={20} />
                  {paymentMethod === "cash" && (
                    <Check size={18} className="text-[#FCE08B]" />
                  )}
                </div>
                <span className="font-title text-xs lg:text-sm font-bold">
                  Espèces (Cash)
                </span>
                <span
                  className={`text-xs ${paymentMethod === "cash" ? "text-gray-300" : "text-gray-400"}`}
                >
                  Paiement pris en charge par le serveur
                </span>
              </button>

              <button
                onClick={() => onPaymentMethodChange("mobile")}
                className={`p-2.5 lg:p-3 rounded-xl lg:rounded-2xl flex flex-col items-start gap-1 lg:gap-1.5 border-2 transition-all text-left
                        ${paymentMethod === "mobile" ? "border-[#0C3D21] bg-[#0C3D21] text-white" : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"}`}
              >
                <div className="flex justify-between w-full items-center">
                  <Smartphone size={20} />
                  {paymentMethod === "mobile" && (
                    <Check size={18} className="text-[#FCE08B]" />
                  )}
                </div>
                <span className="font-title text-xs lg:text-sm font-bold">
                  Mobile Money
                </span>
                <span
                  className={`text-xs ${paymentMethod === "mobile" ? "text-gray-300" : "text-gray-400"}`}
                >
                  Payez depuis votre téléphone
                </span>
              </button>
            </div>

            {/* Contenu dynamique selon le choix */}
            {paymentMethod === "cash" ? (
              <div className="min-h-0 flex-1 bg-white/55 border border-white/70 rounded-2xl p-2.5 lg:p-4 flex flex-row items-center justify-center gap-3 lg:gap-5">
                <img
                  src="/images/serveur.png"
                  alt="Serveur Café Chic"
                  className="w-16 lg:w-24 max-h-full h-auto object-contain shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="font-serif italic text-base lg:text-xl font-bold text-[#0C3D21] mb-1 flex items-center gap-2">
                    <Banknote size={17} /> Paiement en espèces
                  </h3>
                  <p className="text-gray-600 text-xs lg:text-sm leading-relaxed">
                    Le paiement est pris en charge directement par le serveur.
                  </p>
                </div>
              </div>
            ) : (
              <div className="min-h-0 flex-1 bg-white/55 border border-white/70 rounded-2xl p-2.5 lg:p-4 flex flex-col gap-2 overflow-hidden">
                <div className="shrink-0">
                  <h3 className="font-serif italic text-base lg:text-xl font-bold text-[#0C3D21]">
                    Paiement Mobile Money
                  </h3>
                  <p className="text-gray-500 text-[11px] lg:text-sm">
                    Transférez le montant exact avec les informations
                    ci-dessous.
                  </p>
                </div>

                <div className="min-h-0 flex-1 grid grid-cols-2 gap-2">
                  <div className="rounded-xl border border-[#A5D6A7] bg-[#E8F5E9] p-2 lg:p-2">
                    <p className="text-[9px] lg:text-[10px] font-bold uppercase tracking-wide text-[#52745A]">
                      Numéro de paiement
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 font-mono text-sm lg:text-lg font-bold text-[#0C3D21]">
                      <Phone size={15} /> 01 96 73 49 79
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E8DCCB] bg-white/75 p-2 lg:p-2">
                    <p className="text-[9px] lg:text-[10px] font-bold uppercase tracking-wide text-gray-500">
                      Bénéficiaire
                    </p>
                    <p className="mt-1 font-title text-xs lg:text-sm font-bold text-[#0C3D21]">
                      Café Chic Restaurant
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Boutons d'action */}
            <div className="shrink-0 mt-auto space-y-1.5 pt-1">
              {paymentMethod === "mobile" ? (
                <Button
                  type="button"
                  onClick={onPaymentComplete}
                  className="w-full h-10 lg:h-12 rounded-full bg-[#0C3D21] hover:bg-[#072B17] text-white text-sm lg:text-base font-bold flex gap-3 shadow-lg"
                >
                  <CheckCircle2 size={18} /> J'ai effectué le paiement
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={onPaymentComplete}
                  className="w-full h-10 lg:h-12 rounded-full bg-[#0C3D21] hover:bg-[#072B17] text-white text-sm lg:text-base font-bold flex gap-3 shadow-lg"
                >
                  <CheckCircle2 size={18} /> Confirmer la commande
                </Button>
              )}

              <p className="flex items-center justify-center gap-2 text-center text-[10px] leading-tight text-gray-600 lg:text-xs">
                <Info size={14} className="shrink-0" />
                {paymentMethod === "cash"
                  ? "Paiement en espèces pris en charge par le serveur."
                  : "Le paiement sera confirmé par le serveur."}
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
