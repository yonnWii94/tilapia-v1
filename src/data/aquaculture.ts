export interface WaterQuality {
  temperature: number;
  temperatureChange: number;
  oxygen: number;
  oxygenChange: number;
  ph: number;
  phChange: number;
}

export interface GrowthCycle {
  id: string;
  species: string;
  stage: string;
  progress: number;
  harvestDate: string;
  tonnage: number;
  icon: string;
}

export interface Basin {
  id: string;
  status: "ok" | "alert" | "maintenance" | "empty";
  species?: string;
}

export interface SanitaryAlert {
  id: string;
  basin: string;
  issue: string;
  action: string;
  severity: "warning" | "critical";
}

export interface FeedingSchedule {
  nextFeeding: string;
  timeUntil: string;
  quantity: number;
  progress: number;
}

export interface Stock {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  capacity: number;
  lowStock: boolean;
}

export const waterQuality: WaterQuality = {
  temperature: 26.5,
  temperatureChange: 1.2,
  oxygen: 7.2,
  oxygenChange: -0.5,
  ph: 8.1,
  phChange: 0.1,
};

export const growthCycles: GrowthCycle[] = [
  {
    id: "1",
    species: "Tilapia Niloticus",
    stage: "Croissance finale",
    progress: 75,
    harvestDate: "12 Mai 2024",
    tonnage: 4.2,
    icon: "fish",
  },
  {
    id: "2",
    species: "Crevettes Tigrées",
    stage: "Post-larvaire",
    progress: 45,
    harvestDate: "28 Juin 2024",
    tonnage: 1.8,
    icon: "shrimp",
  },
  {
    id: "3",
    species: "Huîtres de Somone",
    stage: "Élevage intermédiaire",
    progress: 60,
    harvestDate: "15 Juillet 2024",
    tonnage: 8.5,
    icon: "shell",
  },
];

export const basins: Basin[] = [
  { id: "B01", status: "ok", species: "Tilapia" },
  { id: "B02", status: "ok", species: "Tilapia" },
  { id: "B03", status: "ok", species: "Crevettes" },
  { id: "B04", status: "alert", species: "Tilapia" },
  { id: "B05", status: "ok", species: "Huîtres" },
  { id: "B06", status: "maintenance" },
  { id: "B07", status: "empty" },
  { id: "B08", status: "empty" },
];

export const sanitaryAlerts: SanitaryAlert[] = [
  {
    id: "1",
    basin: "Bassin #04",
    issue: "Ammoniaque élevé",
    action: "Changement d'eau",
    severity: "warning",
  },
];

export const feedingSchedule: FeedingSchedule = {
  nextFeeding: "14:30",
  timeUntil: "Dans 12 min",
  quantity: 45.5,
  progress: 85,
};

export const stocks: Stock[] = [
  { id: "1", name: "Granulés Croissance", quantity: 720, unit: "kg", capacity: 1000, lowStock: false },
  { id: "2", name: "Alevins Tilapia", quantity: 12500, unit: "units", capacity: 20000, lowStock: false },
  { id: "3", name: "Larves Crevettes", quantity: 8000, unit: "units", capacity: 15000, lowStock: true },
];

export const farmLocation = {
  name: "Estuaire de la Somone",
  coordinates: "14.4839° N, 17.0706° W",
};
