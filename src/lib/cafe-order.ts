export type Category =
  | "Tout"
  | "Plats"
  | "Boissons"
  | "Desserts"
  | "Accompagnements"
  | "Petits-déjeuners"
  | "Snacks";

export type Product = {
  id: number;
  name: string;
  category: Exclude<Category, "Tout">;
  price: number;
  image: string;
  description?: string;
};

export type CartItem = Product & { quantity: number };

export type PaymentMethod = "cash" | "mobile";

export const formatPrice = (price: number) => `${price.toLocaleString("fr-FR")} FCFA`;
