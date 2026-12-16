import type {
  CafeOrder,
  CafeProduct,
  DiningTable,
  Employee,
  Expense,
  Ingredient,
  PeriodReport,
  PurchaseOrder,
  Recipe,
  ReportProduct,
  Supplier,
} from "@/types/cafe";

const image = (id: string, width = 400) =>
  `https://images.unsplash.com/${id}?q=80&w=${width}&auto=format&fit=crop`;

export const initialProducts: CafeProduct[] = [
  { id: 1, name: "Poulet braisé", category: "Plats", price: 3500, image: image("photo-1598515214211-89d3c73ae83b"), description: "Poulet braisé accompagné de sa garniture.", stock: "12", status: "Disponible" },
  { id: 2, name: "Riz sauté", category: "Plats", price: 3000, image: image("photo-1603133872878-684f208fb84b"), description: "Riz sauté aux légumes.", stock: "25", status: "Disponible" },
  { id: 3, name: "Burger Chic", category: "Plats", price: 4000, image: image("photo-1568901346375-23c9450c58cd"), description: "Burger maison, steak, fromage, salade et sauce.", stock: "Illimité", status: "Disponible" },
  { id: 4, name: "Spaghetti bolo", category: "Plats", price: 3000, image: image("photo-1622973536968-3ead9e780960"), description: "Spaghetti à la sauce bolognaise.", stock: "Illimité", status: "Disponible" },
  { id: 5, name: "Salade poulet", category: "Accompagnements", price: 3500, image: image("photo-1546069901-ba9599a7e63c"), description: "Salade fraîche au poulet grillé.", stock: "Illimité", status: "Disponible" },
  { id: 6, name: "Jus d’orange", category: "Boissons", price: 1500, image: image("photo-1613478223719-2ab802602423"), description: "Jus d’orange pressé.", stock: "28", status: "Disponible" },
  { id: 7, name: "Poisson braisé", category: "Plats", price: 5000, image: image("photo-1519708227418-c8fd9a32b7a2"), description: "Poisson braisé et accompagnement.", stock: "Illimité", status: "Disponible" },
  { id: 8, name: "Pizza margherita", category: "Plats", price: 4000, image: image("photo-1574071318508-1cdbab80d002"), description: "Pizza tomate, mozzarella et basilic.", stock: "Illimité", status: "Disponible" },
  { id: 9, name: "Gâteau au chocolat", category: "Desserts", price: 2000, image: image("photo-1578985545062-69928b1d9587"), description: "Gâteau moelleux au chocolat.", stock: "12", status: "Disponible" },
  { id: 10, name: "Croissant au beurre", category: "Desserts", price: 1200, image: image("photo-1555507036-ab1f4038808a"), description: "Croissant pur beurre.", stock: "20", status: "Disponible" },
  { id: 11, name: "Café latte", category: "Boissons", price: 1800, image: image("photo-1511920170033-f8396924c348"), description: "Espresso et lait chaud.", stock: "Illimité", status: "Disponible" },
  { id: 12, name: "Jus de fruits frais", category: "Boissons", price: 2000, image: image("photo-1544145945-f90425340c7e"), description: "Jus de fruits frais du jour.", stock: "16", status: "Disponible" },
  { id: 13, name: "Frites maison", category: "Accompagnements", price: 1200, image: image("photo-1573080496219-bb080dd4f877"), description: "Portion de frites croustillantes.", stock: "35", status: "Disponible" },
  { id: 14, name: "Smoothie tropical", category: "Boissons", price: 2500, image: image("photo-1622597467836-f3285f2131b8"), description: "Smoothie aux fruits tropicaux.", stock: "8", status: "Disponible" },
];

export const initialIngredients: Ingredient[] = [
  { id: 1, name: "Poulet", category: "Viandes", quantity: 12, minStock: 5, unit: "kg", value: 60000, image: image("photo-1604503468506-a8da13d82791", 150) },
  { id: 2, name: "Tomate", category: "Légumes", quantity: 8, minStock: 10, unit: "kg", value: 16000, image: image("photo-1592924357228-91a4daadcfea", 150) },
  { id: 3, name: "Riz", category: "Céréales", quantity: 25, minStock: 10, unit: "kg", value: 22500, image: image("photo-1586201375761-83865001e31c", 150) },
  { id: 4, name: "Huile végétale", category: "Épicerie", quantity: 5, minStock: 3, unit: "L", value: 7500, image: image("photo-1474979266404-7eaacbcd87c5", 150) },
  { id: 5, name: "Fromage", category: "Laitiers", quantity: 2, minStock: 3, unit: "kg", value: 10000, image: image("photo-1486297678162-eb2a19b0a32d", 150) },
  { id: 6, name: "Œufs", category: "Divers", quantity: 0, minStock: 2, unit: "plateaux", value: 0, image: image("photo-1582722872445-44dc5f7e3c8f", 150) },
];

export const initialRecipes: Recipe[] = [
  { id: 1, name: "Burger Chic", category: "Plat", description: "Burger maison, steak, fromage, salade et sauce.", ingredientsCount: 7, image: image("photo-1568901346375-23c9450c58cd", 150) },
  { id: 2, name: "Salade poulet", category: "Plat", description: "Salade fraîche au poulet grillé.", ingredientsCount: 6, image: image("photo-1546069901-ba9599a7e63c", 150) },
  { id: 3, name: "Poulet grillé", category: "Plat", description: "Poulet grillé et accompagnement du jour.", ingredientsCount: 5, image: image("photo-1598515214211-89d3c73ae83b", 150) },
  { id: 4, name: "Frites", category: "Accompagnement", description: "Frites dorées préparées sur place.", ingredientsCount: 3, image: image("photo-1576107232684-1279f390859f", 150) },
  { id: 5, name: "Gâteau au chocolat", category: "Dessert", description: "Gâteau fondant au chocolat.", ingredientsCount: 6, image: image("photo-1578985545062-69928b1d9587", 150) },
];

export const initialExpenses: Expense[] = [
  { id: 1, date: "2026-12-08", label: "Achat de légumes", category: "Approvisionnement", amount: 15000, mode: "Cash" },
  { id: 2, date: "2026-12-06", label: "Gaz de cuisine", category: "Énergie", amount: 7500, mode: "Mobile Money" },
  { id: 3, date: "2026-12-05", label: "Produits d'entretien", category: "Entretien", amount: 4000, mode: "Cash" },
  { id: 4, date: "2026-12-03", label: "Transport fournisseurs", category: "Transport", amount: 3000, mode: "Cash" },
  { id: 5, date: "2026-12-02", label: "Réparation réfrigérateur", category: "Maintenance", amount: 6000, mode: "Mobile Money" },
];

export const initialEmployees: Employee[] = [
  { id: "EMP-001", name: "Kossi Adjaho", role: "Administrateur", phone: "+229 97 12 34 56", email: "kossi@cafechic.bj", status: "Actif", avatar: image("photo-1506794778202-cad84cf45f1d", 100) },
  { id: "EMP-002", name: "Aïcha Vodounou", role: "Manager", phone: "+229 96 45 78 90", email: "aicha@cafechic.bj", status: "Actif", avatar: image("photo-1534528741775-53994a69daeb", 100) },
  { id: "EMP-003", name: "Ignace Tovi", role: "Cuisinier", phone: "+229 95 33 21 10", email: "ignace@cafechic.bj", status: "Actif", avatar: image("photo-1507003211169-0a1dd7228f2d", 100) },
  { id: "EMP-004", name: "Sandra Hounkpe", role: "Serveuse", phone: "+229 97 88 66 55", email: "sandra@cafechic.bj", status: "Actif", avatar: image("photo-1544005313-94ddf0286df2", 100) },
  { id: "EMP-005", name: "Roméo Kpadonou", role: "Caissier", phone: "+229 96 11 22 33", email: "romeo@cafechic.bj", status: "Suspendu", avatar: image("photo-1500648767791-00dcc994a43e", 100) },
];

export const initialSuppliers: Supplier[] = [
  { id: 1, name: "AgroBénin SARL", description: "Produits agricoles, viandes" },
  { id: 2, name: "Ferme du Plateau", description: "Légumes, fruits frais" },
  { id: 3, name: "Distribution Alimentaire", description: "Épicerie, produits secs" },
  { id: 4, name: "Fruits & Légumes Bénin", description: "Fruits et légumes de saison" },
];

export const initialPurchaseOrders: PurchaseOrder[] = [
  { id: "ACH-015", supplierId: 1, date: "2026-12-08", amount: 25000, status: "En cours" },
  { id: "ACH-014", supplierId: 2, date: "2026-12-06", amount: 18500, status: "Réceptionnée" },
  { id: "ACH-013", supplierId: 3, date: "2026-12-04", amount: 32000, status: "Réceptionnée" },
  { id: "ACH-012", supplierId: 1, date: "2026-12-01", amount: 15000, status: "Réceptionnée" },
  { id: "ACH-011", supplierId: 4, date: "2026-11-28", amount: 14500, status: "En cours" },
];

export const initialTables: DiningTable[] = [
  { id: "Table 01", capacity: 2, status: "Libre", category: "Ordinaire" },
  { id: "Table 02", capacity: 4, status: "Occupée", category: "VIP", time: "Il y a 45 min", amount: 12500 },
  { id: "Table 03", capacity: 2, status: "En attente", category: "Ordinaire", time: "Il y a 1h", amount: 8000 },
  { id: "Table 04", capacity: 6, status: "Occupée", category: "Ordinaire", time: "Il y a 15 min", amount: 24000 },
  { id: "Table 05", capacity: 4, status: "Libre", category: "VIP" },
  { id: "Table 06", capacity: 2, status: "Libre", category: "Ordinaire" },
  { id: "Table 07", capacity: 4, status: "Occupée", category: "Ordinaire", time: "Il y a 5 min", amount: 3500 },
  { id: "Table 08", capacity: 8, status: "En attente", category: "VIP", time: "Il y a 2h", amount: 45000 },
  { id: "Table 09", capacity: 2, status: "Libre", category: "Ordinaire" },
  { id: "Table 10", capacity: 4, status: "Libre", category: "Ordinaire" },
  { id: "Table 11", capacity: 2, status: "Occupée", category: "Ordinaire", time: "Il y a 20 min", amount: 6000 },
  { id: "Table 12", capacity: 4, status: "Occupée", category: "VIP", time: "Il y a 1 min", amount: 9000 },
];

const orderItem = (name: string, price: number, quantity: number, photo: string) => ({
  name,
  price,
  quantity,
  image: image(photo, 200),
});

export const initialServiceOrders: CafeOrder[] = [
  {
    id: "CC-0287", table: "Table 12", date: "2026-12-15", time: "Il y a 1 min", status: "Nouveau", total: 9000,
    items: [
      orderItem("Burger Chic", 4000, 1, "photo-1568901346375-23c9450c58cd"),
      orderItem("Jus d’orange", 1500, 1, "photo-1600271886742-f049cd451b02"),
      orderItem("Salade poulet", 3500, 1, "photo-1546069901-ba9599a7e63c"),
    ],
  },
  {
    id: "CC-0286", table: "Table 05", date: "2026-12-15", time: "Il y a 3 min", status: "Nouveau", total: 6500,
    items: [
      orderItem("Poulet braisé", 3500, 1, "photo-1598515214211-89d3c73ae83b"),
      orderItem("Riz sauté", 3000, 1, "photo-1603133872878-684f208fb84b"),
    ],
  },
  {
    id: "CC-0285", table: "Table 08", date: "2026-12-15", time: "Il y a 5 min", status: "Nouveau", total: 12000,
    items: [],
  },
  {
    id: "CC-0284", table: "Table 03", date: "2026-12-15", time: "Il y a 10 min", status: "En service", total: 5500,
    items: [
      orderItem("Riz sauté", 3000, 1, "photo-1603133872878-684f208fb84b"),
      orderItem("Jus d’orange", 1500, 1, "photo-1600271886742-f049cd451b02"),
      orderItem("Eau minérale", 1000, 1, "photo-1523362628745-0c100150b504"),
    ],
  },
  {
    id: "CC-0283", table: "Table 07", date: "2026-12-15", time: "Il y a 15 min", status: "Prêt", total: 4000,
    items: [orderItem("Burger Chic", 4000, 1, "photo-1568901346375-23c9450c58cd")],
  },
  {
    id: "CC-0282", table: "Table 10", date: "2026-12-15", time: "Il y a 20 min", status: "En service", total: 10500,
    items: [
      orderItem("Poulet braisé", 3500, 1, "photo-1598515214211-89d3c73ae83b"),
      orderItem("Spaghetti bolo", 3000, 2, "photo-1622973536968-3ead9e780960"),
    ],
  },
];

export const initialHistoricalOrders: CafeOrder[] = [
  {
    id: "CC-0281", table: "Table 12", date: "2026-12-08", time: "08:30", status: "Servi", total: 9000, paymentMethod: "Mobile Money",
    items: [
      orderItem("Burger Chic", 4000, 1, "photo-1568901346375-23c9450c58cd"),
      orderItem("Jus d’orange", 1500, 1, "photo-1600271886742-f049cd451b02"),
      orderItem("Salade poulet", 3500, 1, "photo-1546069901-ba9599a7e63c"),
    ],
  },
  {
    id: "CC-0280", table: "Table 05", date: "2026-12-08", time: "08:15", status: "Servi", total: 6500, paymentMethod: "Espèces",
    items: [
      orderItem("Poulet braisé", 3500, 1, "photo-1598515214211-89d3c73ae83b"),
      orderItem("Riz sauté", 3000, 1, "photo-1603133872878-684f208fb84b"),
    ],
  },
  {
    id: "CC-0279", table: "Table 08", date: "2026-12-07", time: "19:45", status: "Servi", total: 12000, paymentMethod: "Mobile Money",
    items: [
      orderItem("Spaghetti bolo", 3000, 2, "photo-1622973536968-3ead9e780960"),
      orderItem("Burger Chic", 4000, 1, "photo-1568901346375-23c9450c58cd"),
      orderItem("Jus d’orange", 2000, 1, "photo-1600271886742-f049cd451b02"),
    ],
  },
];

export const topSellingProducts: ReportProduct[] = [
  { rank: 1, name: "Poulet braisé", quantity: 62, revenue: 124000, image: initialProducts[0].image },
  { rank: 2, name: "Riz cantonais", quantity: 48, revenue: 96000, image: initialProducts[1].image },
  { rank: 3, name: "Burger Chic", quantity: 37, revenue: 74000, image: initialProducts[2].image },
  { rank: 4, name: "Jus de mangue", quantity: 35, revenue: 35000, image: image("photo-1546173159-315724a31696", 100) },
  { rank: 5, name: "Salade fraîche", quantity: 28, revenue: 28000, image: initialProducts[4].image },
];

export const periodReports: PeriodReport[] = [
  { period: "Aujourd'hui", revenue: 120000, expenses: 8500, result: 111500, margin: 92.9 },
  { period: "Cette semaine", revenue: 520000, expenses: 38500, result: 481500, margin: 92.6 },
  { period: "Ce mois", revenue: 2145000, expenses: 156000, result: 1989000, margin: 92.7 },
  { period: "Ce trimestre", revenue: 6320000, expenses: 487000, result: 5833000, margin: 92.3 },
];

export const weeklyPerformance = [
  { day: "Lun", revenue: 60000, expenses: 5000 },
  { day: "Mar", revenue: 70000, expenses: 4500 },
  { day: "Mer", revenue: 55000, expenses: 6000 },
  { day: "Jeu", revenue: 65000, expenses: 5500 },
  { day: "Ven", revenue: 75000, expenses: 6000 },
  { day: "Sam", revenue: 100000, expenses: 7000 },
  { day: "Dim", revenue: 95000, expenses: 4500 },
];

export const bestSellingDashboardProducts = [
  { name: "Poulet braisé", sales: 62 },
  { name: "Riz cantonais", sales: 48 },
  { name: "Burger Chic", sales: 37 },
  { name: "Jus de mangue", sales: 35 },
  { name: "Salade fraîche", sales: 28 },
];

export const productCategories = ["Plats", "Boissons", "Desserts", "Accompagnements", "Petits-déjeuners", "Snacks"] as const;
export const expenseCategories = ["Approvisionnement", "Énergie", "Entretien", "Transport", "Maintenance"] as const;
export const paymentModes = ["Cash", "Mobile Money"] as const;
export const recipeCategories = ["Plat", "Accompagnement", "Dessert", "Boisson"] as const;
export const employeeRoles = ["Administrateur", "Manager", "Cuisinier", "Serveuse", "Caissier"] as const;
export const employeeStatuses = ["Actif", "Suspendu"] as const;
export const purchaseStatuses = ["En cours", "Réceptionnée", "Annulée"] as const;
export const ingredientUnits = ["kg", "g", "L", "mL", "pièces", "plateaux"] as const;

export const burgerIngredients = [
  { name: "Pain burger", quantity: "1", unit: "pièce", unitCost: "350 FCFA", totalCost: "350 FCFA", image: image("photo-1509440159596-0249088772ff", 100) },
  { name: "Steak haché", quantity: "100", unit: "g", unitCost: "1 800 FCFA / kg", totalCost: "180 FCFA", image: image("photo-1588347818036-558601350947", 100) },
  { name: "Fromage", quantity: "1", unit: "tranche", unitCost: "100 FCFA", totalCost: "100 FCFA", image: image("photo-1486297678162-eb2a19b0a32d", 100) },
  { name: "Salade", quantity: "20", unit: "g", unitCost: "400 FCFA / kg", totalCost: "8 FCFA", image: image("photo-1622206151226-18ca2c9ab4a1", 100) },
  { name: "Tomate", quantity: "30", unit: "g", unitCost: "500 FCFA / kg", totalCost: "15 FCFA", image: image("photo-1592924357228-91a4daadcfea", 100) },
  { name: "Oignon", quantity: "10", unit: "g", unitCost: "500 FCFA / kg", totalCost: "5 FCFA", image: image("photo-1618512496248-a07fe83aa8cb", 100) },
  { name: "Sauce spéciale", quantity: "20", unit: "g", unitCost: "2 000 FCFA / kg", totalCost: "40 FCFA", image: image("photo-1472476443507-c7a5948772fc", 100) },
];

export const upcomingStaffEvents = [
  { title: "Anniversaire", description: "Sandra Hounkpe — 12 Déc. 2026", icon: "birthday", color: "bg-orange-50 text-orange-600" },
  { title: "Fin de contrat", description: "Ignace Tovi — 31 Déc. 2026", icon: "calendar", color: "bg-amber-50 text-amber-600" },
  { title: "Renouvellement", description: "Aïcha Vodounou — 15 Déc. 2026", icon: "renewal", color: "bg-purple-50 text-purple-600" },
];

export const recentReceptions = [
  { name: "Tomate (50 kg)", ref: "ACH-014 · 06 Déc. 2026", image: image("photo-1592924357228-91a4daadcfea", 100) },
  { name: "Poulet (20 kg)", ref: "ACH-013 · 04 Déc. 2026", image: image("photo-1604503468506-a8da13d82791", 100) },
  { name: "Riz (25 kg)", ref: "ACH-012 · 01 Déc. 2026", image: image("photo-1586201375761-83865001e31c", 100) },
];

export const reportCards = [
  { title: "Rapport des ventes", desc: "Détail des ventes par période, produit et catégorie", icon: "sales" },
  { title: "Rapport des stocks", desc: "État du stock, mouvements et seuils d'alerte", icon: "stock" },
  { title: "Rapport des dépenses", desc: "Détail des dépenses par catégorie", icon: "expenses" },
  { title: "Rapport du personnel", desc: "Présence, activités et performances", icon: "staff" },
] as const;