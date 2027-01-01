export interface FishingTrip {
  id: string;
  date: string;
  departureTime: string;
  arrivalTime: string;
  departurePort: string;
  crew: number;
  zone: string;
  zoneCoords: { lat: number; lng: number };
  gear: "filet_maillant" | "ligne_main" | "casiers" | "senne";
  weather: {
    sky: string;
    wind: string;
    swell: string;
  };
  observations: string[];
  catches: {
    species: string;
    quantity: number;
    unit: string;
  }[];
  notes: string;
  status: "brouillon" | "soumis" | "valide";
}

export interface Pirogue {
  id: string;
  name: string;
  registration: string;
  length: number;
  motorPower: number;
}

export const gearTypes = [
  { id: "filet_maillant", label: "Filet Maillant", icon: "Grid3X3" },
  { id: "ligne_main", label: "Ligne à Main", icon: "Anchor" },
  { id: "casiers", label: "Casiers", icon: "Box" },
  { id: "senne", label: "Senne Tournante", icon: "Sailboat" },
];

export const weatherOptions = {
  sky: ["Ensoleillé", "Nuageux", "Couvert", "Pluvieux"],
  wind: ["Calme", "Vent léger", "Vent modéré", "Vent fort"],
  swell: ["Houle faible", "Houle modérée", "Houle forte"],
};

export const observationTags = [
  { id: "dauphins", label: "Dauphins", positive: true },
  { id: "tortues", label: "Tortues", positive: true },
  { id: "pollution", label: "Pollution plastique", positive: false },
  { id: "debris", label: "Débris flottants", positive: false },
  { id: "bancs", label: "Bancs de poissons", positive: true },
];

export const fishingZones = [
  { id: "1", name: "Fosse de Cayar", coords: { lat: 14.92, lng: -17.15 } },
  { id: "2", name: "Baie de Hann", coords: { lat: 14.72, lng: -17.40 } },
  { id: "3", name: "Joal-Fadiouth", coords: { lat: 14.17, lng: -16.85 } },
  { id: "4", name: "Langue de Barbarie", coords: { lat: 15.88, lng: -16.50 } },
  { id: "5", name: "Îles du Saloum", coords: { lat: 13.75, lng: -16.70 } },
];

export const recentTrips: FishingTrip[] = [
  {
    id: "1",
    date: "2024-01-15",
    departureTime: "05:30",
    arrivalTime: "18:00",
    departurePort: "Port de Dakar",
    crew: 4,
    zone: "Fosse de Cayar",
    zoneCoords: { lat: 14.92, lng: -17.15 },
    gear: "filet_maillant",
    weather: { sky: "Ensoleillé", wind: "Vent modéré", swell: "Houle faible" },
    observations: ["dauphins", "bancs"],
    catches: [
      { species: "Thiof", quantity: 85, unit: "kg" },
      { species: "Dorade", quantity: 45, unit: "kg" },
    ],
    notes: "Bonne journée, bancs de thons aperçus au nord-ouest",
    status: "valide",
  },
  {
    id: "2",
    date: "2024-01-12",
    departureTime: "04:45",
    arrivalTime: "16:30",
    departurePort: "Port de Dakar",
    crew: 3,
    zone: "Baie de Hann",
    zoneCoords: { lat: 14.72, lng: -17.40 },
    gear: "ligne_main",
    weather: { sky: "Nuageux", wind: "Vent léger", swell: "Houle modérée" },
    observations: ["debris"],
    catches: [
      { species: "Mérou", quantity: 35, unit: "kg" },
      { species: "Crevettes", quantity: 20, unit: "kg" },
    ],
    notes: "Présence de débris plastiques dans la zone est",
    status: "soumis",
  },
];

export const userPirogues: Pirogue[] = [
  {
    id: "1",
    name: "Gaindé Ndiaye",
    registration: "DK-2024-156",
    length: 12,
    motorPower: 40,
  },
  {
    id: "2",
    name: "Téranga",
    registration: "DK-2023-089",
    length: 10,
    motorPower: 25,
  },
];
