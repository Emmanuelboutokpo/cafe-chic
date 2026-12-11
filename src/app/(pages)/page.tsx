"use client";

import { useState } from "react";
import Payments from "@/components/Payments";
import Orders from "@/components/Orders";
import type { CartItem, PaymentMethod, Product } from "@/lib/cafe-order";
import SuccessPage from "@/components/Success";
import { products } from "@/data/propertyData";


export default function CafeChicOrderingPage() {
  const [view, setView] = useState<"menu" | "payment" | "success">("menu");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [cart, setCart] = useState<CartItem[]>([
    { ...products[2], quantity: 1 },
    { ...products[5], quantity: 1 },
    { ...products[4], quantity: 1 },
  ]);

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

  if (view === "payment") {
    return (
      <Payments
        cart={cart}
        total={total}
        paymentMethod={paymentMethod}
        onPaymentMethodChange={setPaymentMethod}
        onBack={() => setView("menu")}
        onPaymentComplete={() => setView("success")}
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
      onChangeQuantity={changeQuantity}
      onCheckout={() => setView("payment")}
    />
  );
}