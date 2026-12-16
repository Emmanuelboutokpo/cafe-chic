"use client";

import { useState } from "react";
import Payments from "@/components/Payments";
import Orders from "@/components/Orders";
import type { PaymentMethod } from "@/lib/cafe-order";
import SuccessPage from "@/components/Success";
import { useCafeStore } from "@/store";


export default function CafeChicOrderingPage() {
  const [view, setView] = useState<"menu" | "payment" | "success">("menu");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const products = useCafeStore((state) => state.products);
  const cart = useCafeStore((state) => state.cart);
  const addToCart = useCafeStore((state) => state.addToCart);
  const changeCartQuantity = useCafeStore((state) => state.changeCartQuantity);
  const submitCustomerOrder = useCafeStore((state) => state.submitCustomerOrder);

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (view === "payment") {
    return (
      <Payments
        cart={cart}
        total={total}
        paymentMethod={paymentMethod}
        onPaymentMethodChange={setPaymentMethod}
        onBack={() => setView("menu")}
        onPaymentComplete={() => {
          if (submitCustomerOrder(paymentMethod)) setView("success");
        }}
      />
    );
  }

    // --- RENDU ECRAN DE CONFIRMATION ---
  if (view === "success") {
    return (
       <SuccessPage   
        cart={cart}
        total={total}
        onBack={() => setView("menu")}
      />
    );
  }

  return (
    <Orders
      products={products}
      cart={cart}
      count={count}
      total={total}
      onAddToCart={addToCart}
      onChangeQuantity={changeCartQuantity}
      onCheckout={() => setView("payment")}
    />
  );
}