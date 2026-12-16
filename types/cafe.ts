import type { Category, Product } from "@/lib/cafe-order";

export type StaffRole = "Administrateur" | "Manager" | "Cuisinier" | "Serveuse" | "Caissier";
export type StaffStatus = "Actif" | "Suspendu";
export type AppRole = "admin" | "server";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: AppRole;
};

export type CafeProduct = Product & {
  stock: string;
  status: "Disponible" | "Indisponible";
};

export type Ingredient = {
  id: number;
  name: string;
  category: string;
  quantity: number;
  minStock: number;
  unit: string;
  value: number;
  image: string;
};

export type DailyInventory = {
  date: string;
  itemCount: number;
  recordedAt: string;
};

export type Recipe = {
  id: number;
  name: string;
  category: string;
  description: string;
  ingredientsCount: number;
  image: string;
};

export type Expense = {
  id: number;
  date: string;
  label: string;
  category: string;
  amount: number;
  mode: "Cash" | "Mobile Money";
};

export type Employee = {
  id: string;
  name: string;
  role: StaffRole;
  phone: string;
  email: string;
  status: StaffStatus;
  avatar: string;
};

export type Supplier = {
  id: number;
  name: string;
  description: string;
};

export type PurchaseStatus = "En cours" | "Réceptionnée" | "Annulée";

export type PurchaseOrder = {
  id: string;
  supplierId: number;
  date: string;
  amount: number;
  status: PurchaseStatus;
};

export type TableStatus = "Libre" | "Occupée" | "En attente";
export type TableCategory = "Ordinaire" | "VIP";

export type DiningTable = {
  id: string;
  capacity: number;
  status: TableStatus;
  category: TableCategory;
  time?: string;
  amount?: number;
};

export type CafeOrderStatus = "Nouveau" | "En service" | "Prêt" | "Servi" | "Refusé";

export type CafeOrderItem = {
  name: string;
  price: number;
  quantity: number;
  image: string;
};

export type CafeOrder = {
  id: string;
  table: string;
  date: string;
  time: string;
  status: CafeOrderStatus;
  items: CafeOrderItem[];
  total: number;
  paymentMethod?: "Espèces" | "Mobile Money";
};

export type ReportProduct = {
  rank: number;
  name: string;
  quantity: number;
  revenue: number;
  image: string;
};

export type PeriodReport = {
  period: string;
  revenue: number;
  expenses: number;
  result: number;
  margin: number;
};

export type MenuCategory = Exclude<Category, "Tout">;
