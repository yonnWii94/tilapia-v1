export interface PremiumProduct {
  id: string;
  name: string;
  scientificName?: string;
  description: string;
  pricePerKg: number;
  moq: string;
  origin: string;
  status: "disponible" | "livraison_j1" | "derniers_lots";
  image: string;
  category: "poissons_nobles" | "crustaces" | "preparations";
  certifications: string[];
}

export interface DeliverySlot {
  date: string;
  timeSlot: string;
}

export interface RecentOrder {
  id: string;
  date: string;
  total: number;
}

export interface NewsAlert {
  id: string;
  message: string;
  type: "info" | "success";
}

export const quais = [
  { id: "all", label: "Tous les Quais" },
  { id: "soumbedioune", label: "Soumbédioune" },
  { id: "joal", label: "Joal-Fadiouth" },
  { id: "mbour", label: "Mbour" },
];

export const productCategories = [
  { id: "all", label: "Tous les produits" },
  { id: "poissons_nobles", label: "Poissons Nobles" },
  { id: "crustaces", label: "Crustacés & Mollusques" },
  { id: "preparations", label: "Filets & Préparations" },
];

export const certificationFilters = [
  { id: "haccp", label: "HACCP" },
  { id: "peche_durable", label: "Pêche Durable" },
  { id: "qualite_export", label: "Qualité Export" },
];

export const premiumProducts: PremiumProduct[] = [
  {
    id: "1",
    name: "Langouste Royale",
    scientificName: "Palinurus regius",
    description: "Entière",
    pricePerKg: 18500,
    moq: "5kg",
    origin: "joal",
    status: "disponible",
    image: "/placeholder.svg",
    category: "crustaces",
    certifications: ["haccp", "qualite_export"],
  },
  {
    id: "2",
    name: "Thon Albacore",
    scientificName: "Qualité Sashimi",
    description: "Longe",
    pricePerKg: 7200,
    moq: "10kg",
    origin: "mbour",
    status: "livraison_j1",
    image: "/placeholder.svg",
    category: "poissons_nobles",
    certifications: ["haccp", "peche_durable"],
  },
  {
    id: "3",
    name: "Filet de Mérou Noir",
    scientificName: "Prêt à cuire",
    description: "Sans peau",
    pricePerKg: 9800,
    moq: "3kg",
    origin: "soumbedioune",
    status: "derniers_lots",
    image: "/placeholder.svg",
    category: "preparations",
    certifications: ["haccp"],
  },
  {
    id: "4",
    name: "Crevettes Tigrées",
    scientificName: "Penaeus monodon",
    description: "Calibre 16/20",
    pricePerKg: 14500,
    moq: "5kg",
    origin: "joal",
    status: "disponible",
    image: "/placeholder.svg",
    category: "crustaces",
    certifications: ["haccp", "qualite_export", "peche_durable"],
  },
  {
    id: "5",
    name: "Espadon Fumé",
    scientificName: "Xiphias gladius",
    description: "Tranches sous-vide",
    pricePerKg: 12000,
    moq: "2kg",
    origin: "mbour",
    status: "disponible",
    image: "/placeholder.svg",
    category: "preparations",
    certifications: ["haccp"],
  },
];

export const deliverySlots: DeliverySlot[] = [
  { date: "Aujourd'hui", timeSlot: "14:00 - 16:00" },
  { date: "Demain", timeSlot: "08:00 - 10:00" },
];

export const recentOrders: RecentOrder[] = [
  { id: "INV-2023-084", date: "12 Oct", total: 450000 },
  { id: "INV-2023-082", date: "05 Oct", total: 890000 },
];

export const newsAlerts: NewsAlert[] = [
  {
    id: "1",
    message: "DIRECT DES QUAIS | QUAI DE JOAL : 12 NOUVEAUX LOTS (ESPADON, LOTTE) ARRIVÉS IL Y A 10 MIN",
    type: "info",
  },
  {
    id: "2",
    message: "QUAI DE SOUMBÉDIOUNE : FRAÎCHEUR GARANTIE CERTIFICATION HACCP CONFIRMÉE",
    type: "success",
  },
];

export const statusLabels: Record<string, { label: string; color: string }> = {
  disponible: { label: "Disponible", color: "bg-green-100 text-green-700" },
  livraison_j1: { label: "Livraison J+1", color: "bg-blue-100 text-blue-700" },
  derniers_lots: { label: "Derniers Lots", color: "bg-orange-100 text-orange-700" },
};
