export interface SportCatch {
  id: string;
  species: string;
  weight: number;
  length: number;
  location: string;
  angler: string;
  date: string;
  status: "released" | "kept";
  image?: string;
}

export interface TourLicense {
  id: string;
  name: string;
  nationality: string;
  expiresAt: string;
  status: "active" | "pending" | "expired";
}

export interface FishingCenter {
  id: string;
  name: string;
  location: string;
  rating: number;
  priceRange: string;
  specialties: string[];
  nextAvailable: string;
}

export interface LocalRecord {
  rank: number;
  species: string;
  weight: number;
  boat: string;
}

export const statsSportive = {
  sortiesMois: 24,
  sortiesChange: "+12.5%",
  captures: 112,
  tauxSurvie: "98%",
  chiffreAffaires: "4.2M CFA",
  enAttente: "450k CFA",
};

export const recentCatches: SportCatch[] = [
  { id: "1", species: "Espadon Voilier", weight: 45, length: 2.1, location: "Baie de Hann", angler: "Marc Dupont", date: "02/11/2024", status: "released" },
  { id: "2", species: "Marlin Bleu", weight: 120, length: 2.8, location: "Fosse de Kayar", angler: "Jean L. (Skipper)", date: "06/11/2024", status: "released" },
  { id: "3", species: "Thon Jaune", weight: 35, length: 1.4, location: "Cap-Vert", angler: "Sophie Martin", date: "05/11/2024", status: "kept" },
];

export const tourLicenses: TourLicense[] = [
  { id: "1", name: "M. Dupont (7J)", nationality: "FR", expiresAt: "12/11/24", status: "active" },
  { id: "2", name: "S. Williams (1J)", nationality: "US", expiresAt: "08/11/24", status: "pending" },
];

export const fishingCenters: FishingCenter[] = [
  { id: "1", name: "Dakar Fishing Club", location: "Ngor", rating: 4.8, priceRange: "150-350k CFA", specialties: ["Marlin", "Espadon"], nextAvailable: "Demain" },
  { id: "2", name: "Kayar Sport Fishing", location: "Kayar", rating: 4.6, priceRange: "100-250k CFA", specialties: ["Thon", "Barracuda"], nextAvailable: "03/11" },
  { id: "3", name: "Saly Deep Sea", location: "Saly", rating: 4.5, priceRange: "200-400k CFA", specialties: ["Marlin", "Voilier"], nextAvailable: "05/11" },
];

export const localRecords: LocalRecord[] = [
  { rank: 1, species: "Marlin Bleu", weight: 245, boat: 'Bateau "Le Diambars"' },
  { rank: 2, species: "Thon Jaune", weight: 88, boat: "Dakar Fishing Club" },
  { rank: 3, species: "Coryphène", weight: 28, boat: "Skipper Pape I." },
];

export const weatherSportive = {
  location: "Dakar, Presqu'île du Cap-Vert",
  temp: 28,
  houle: "0.8m",
  vent: "12 kts NNE",
  mareeBasse: "09:42",
  mareeHaute: "16:15",
};
