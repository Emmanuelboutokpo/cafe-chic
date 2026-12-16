"use client";

import { create } from "zustand";
import { authApi } from "@/lib/auth-api";
import { ApiError } from "@/lib/api-client";
import { demoStaffCredentials } from "@/data/auth.data";
import type { CartItem, PaymentMethod, Product } from "@/lib/cafe-order";
import {
  initialEmployees,
  initialExpenses,
  initialHistoricalOrders,
  initialIngredients,
  initialProducts,
  initialPurchaseOrders,
  initialRecipes,
  initialServiceOrders,
  initialSuppliers,
  initialTables,
} from "@/data/common.data";
import type {
  AuthUser,
  CafeOrder,
  CafeOrderStatus,
  CafeProduct,
  DailyInventory,
  DiningTable,
  Employee,
  Expense,
  Ingredient,
  PurchaseOrder,
  Recipe,
  Supplier,
} from "@/types/cafe";

export type AuthStatus = "checking" | "authenticated" | "unauthenticated" | "unavailable";
export type StateUpdate<T> = T | ((current: T) => T);
const hasBackendUrl = Boolean(process.env.NEXT_PUBLIC_API_URL);

type CafeStore = {
  authStatus: AuthStatus;
  authUser: AuthUser | null;
  authError: string | null;
  checkSession: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<AuthUser>;
  signOut: () => Promise<void>;
  products: CafeProduct[];
  setProducts: (update: StateUpdate<CafeProduct[]>) => void;
  ingredients: Ingredient[];
  setIngredients: (update: StateUpdate<Ingredient[]>) => void;
  dailyInventories: DailyInventory[];
  setDailyInventories: (update: StateUpdate<DailyInventory[]>) => void;
  recipes: Recipe[];
  setRecipes: (update: StateUpdate<Recipe[]>) => void;
  expenses: Expense[];
  setExpenses: (update: StateUpdate<Expense[]>) => void;
  employees: Employee[];
  setEmployees: (update: StateUpdate<Employee[]>) => void;
  suppliers: Supplier[];
  setSuppliers: (update: StateUpdate<Supplier[]>) => void;
  purchaseOrders: PurchaseOrder[];
  setPurchaseOrders: (update: StateUpdate<PurchaseOrder[]>) => void;
  tables: DiningTable[];
  setTables: (update: StateUpdate<DiningTable[]>) => void;
  serviceOrders: CafeOrder[];
  setServiceOrders: (update: StateUpdate<CafeOrder[]>) => void;
  historicalOrders: CafeOrder[];
  setHistoricalOrders: (update: StateUpdate<CafeOrder[]>) => void;
  cart: CartItem[];
  setCart: (update: StateUpdate<CartItem[]>) => void;
  addToCart: (product: Product) => void;
  changeCartQuantity: (productId: number, delta: number) => void;
  submitCustomerOrder: (paymentMethod: PaymentMethod) => string | null;
  updateServiceOrder: (id: string, status: CafeOrderStatus) => void;
  removeServiceOrder: (id: string) => void;
};

function applyUpdate<T>(update: StateUpdate<T>, current: T): T {
  return typeof update === "function"
    ? (update as (value: T) => T)(current)
    : update;
}

let sessionRequest: Promise<void> | null = null;

function getLocalDate() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Une erreur inattendue est survenue.";
}

function cartItemFor(product: Product): CartItem {
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    price: product.price,
    image: product.image,
    description: product.description,
    quantity: 1,
  };
}

export const useCafeStore = create<CafeStore>((set, get) => ({
  authStatus: "checking",
  authUser: null,
  authError: null,
  checkSession: async () => {
    if (sessionRequest) return sessionRequest;
    const request = (async () => {
      set({ authStatus: "checking", authError: null });
      if (!hasBackendUrl) {
        set({ authStatus: "unauthenticated", authUser: null, authError: null });
        return;
      }
      try {
        const user = await authApi.getSession();
        set({ authStatus: "authenticated", authUser: user, authError: null });
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          set({ authStatus: "unauthenticated", authUser: null, authError: null });
        } else {
          set({ authStatus: "unavailable", authUser: null, authError: getErrorMessage(error) });
        }
      }
    })();
    sessionRequest = request;
    try {
      await request;
    } finally {
      sessionRequest = null;
    }
  },
  signIn: async (email, password) => {
    set({ authStatus: "checking", authError: null });
    if (!hasBackendUrl) {
      const demoCredential = demoStaffCredentials.find(
        (credential) => credential.email === email.trim().toLowerCase() && credential.password === password
      );
      if (!demoCredential) {
        const error = new Error("Adresse e-mail ou mot de passe incorrect.");
        set({ authStatus: "unauthenticated", authUser: null, authError: error.message });
        throw error;
      }
      set({ authStatus: "authenticated", authUser: demoCredential.user, authError: null });
      return demoCredential.user;
    }
    try {
      const user = await authApi.login(email, password);
      set({ authStatus: "authenticated", authUser: user, authError: null });
      return user;
    } catch (error) {
      set({ authStatus: "unauthenticated", authUser: null, authError: getErrorMessage(error) });
      throw error;
    }
  },
  signOut: async () => {
    set({ authError: null });
    if (!hasBackendUrl) {
      set({ authStatus: "unauthenticated", authUser: null });
      return;
    }
    try {
      await authApi.logout();
      set({ authStatus: "unauthenticated", authUser: null });
    } catch (error) {
      set({ authError: getErrorMessage(error) });
      throw error;
    }
  },
  products: initialProducts,
  setProducts: (update) => set((state) => ({ products: applyUpdate(update, state.products) })),
  ingredients: initialIngredients,
  setIngredients: (update) => set((state) => ({ ingredients: applyUpdate(update, state.ingredients) })),
  dailyInventories: [],
  setDailyInventories: (update) => set((state) => ({ dailyInventories: applyUpdate(update, state.dailyInventories) })),
  recipes: initialRecipes,
  setRecipes: (update) => set((state) => ({ recipes: applyUpdate(update, state.recipes) })),
  expenses: initialExpenses,
  setExpenses: (update) => set((state) => ({ expenses: applyUpdate(update, state.expenses) })),
  employees: initialEmployees,
  setEmployees: (update) => set((state) => ({ employees: applyUpdate(update, state.employees) })),
  suppliers: initialSuppliers,
  setSuppliers: (update) => set((state) => ({ suppliers: applyUpdate(update, state.suppliers) })),
  purchaseOrders: initialPurchaseOrders,
  setPurchaseOrders: (update) => set((state) => ({ purchaseOrders: applyUpdate(update, state.purchaseOrders) })),
  tables: initialTables,
  setTables: (update) => set((state) => ({ tables: applyUpdate(update, state.tables) })),
  serviceOrders: initialServiceOrders,
  setServiceOrders: (update) => set((state) => ({ serviceOrders: applyUpdate(update, state.serviceOrders) })),
  historicalOrders: initialHistoricalOrders,
  setHistoricalOrders: (update) => set((state) => ({ historicalOrders: applyUpdate(update, state.historicalOrders) })),
  cart: [
    cartItemFor(initialProducts[2]),
    cartItemFor(initialProducts[5]),
    cartItemFor(initialProducts[4]),
  ],
  setCart: (update) => set((state) => ({ cart: applyUpdate(update, state.cart) })),
  addToCart: (product) => set((state) => {
    const item = state.cart.find((cartItem) => cartItem.id === product.id);
    return {
      cart: item
        ? state.cart.map((cartItem) => cartItem.id === product.id
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem)
        : [...state.cart, cartItemFor(product)],
    };
  }),
  changeCartQuantity: (productId, delta) => set((state) => ({
    cart: state.cart
      .map((item) => item.id === productId ? { ...item, quantity: item.quantity + delta } : item)
      .filter((item) => item.quantity > 0),
  })),
  submitCustomerOrder: (paymentMethod) => {
    const { cart, serviceOrders, setServiceOrders } = get();
    if (cart.length === 0) return null;
    const nextNumber = Math.max(
      0,
      ...serviceOrders.map((order) => Number(order.id.replace("CC-", ""))),
      ...get().historicalOrders.map((order) => Number(order.id.replace("CC-", "")))
    ) + 1;
    const id = `CC-${String(nextNumber).padStart(4, "0")}`;
    const order: CafeOrder = {
      id,
      table: "Table 12",
      date: getLocalDate(),
      time: "À l’instant",
      status: "Nouveau",
      items: cart.map((item) => ({
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
      })),
      total: cart.reduce((total, item) => total + item.price * item.quantity, 0),
      paymentMethod: paymentMethod === "cash" ? "Espèces" : "Mobile Money",
    };
    setServiceOrders((orders) => [order, ...orders]);
    return id;
  },
  updateServiceOrder: (id, status) => {
    const order = get().serviceOrders.find((item) => item.id === id);
    if (!order) return;
    if (status === "Servi") {
      set((state) => ({
        serviceOrders: state.serviceOrders.filter((item) => item.id !== id),
        historicalOrders: [
          { ...order, status, date: getLocalDate() },
          ...state.historicalOrders,
        ],
      }));
      return;
    }
    set((state) => ({
      serviceOrders: state.serviceOrders.map((item) => item.id === id ? { ...item, status } : item),
    }));
  },
  removeServiceOrder: (id) => set((state) => ({
    serviceOrders: state.serviceOrders.filter((order) => order.id !== id),
  })),
}));
