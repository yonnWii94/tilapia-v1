export interface Equipment {
  id: string;
  name: string;
  category: "moteurs" | "filets" | "gps" | "securite";
  description: string;
  price: number;
  priceUnit: string;
  monthlyPrice?: number;
  image: string;
  rating: number;
  inStock: boolean;
  financing: boolean;
  badge?: string;
}

export const equipmentCategories = [
  { id: "all", label: "Tous les produits", icon: "Grid3X3" },
  { id: "moteurs", label: "Moteurs hors-bord", icon: "Cog" },
  { id: "filets", label: "Filets & Cordages", icon: "Anchor" },
  { id: "gps", label: "GPS & Sondeurs", icon: "Navigation" },
  { id: "securite", label: "Sécurité & Sauvetage", icon: "Shield" },
];

export const maintenanceReminders = [
  {
    id: "1",
    equipment: "Moteur principal (Pirogue A)",
    status: "warning",
    message: "Vidange & Filtres recommandés d'ici 5 jours.",
    progress: 85,
  },
  {
    id: "2",
    equipment: "Sondeur GPS Garmin",
    status: "ok",
    message: "Dernière mise à jour : 12/10/2023. Système à jour.",
    progress: 100,
  },
];

export const bankPartners = ["BNDE", "CMS", "CBAO"];
