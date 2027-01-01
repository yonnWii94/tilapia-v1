export interface SeasonData {
  species: string;
  months: ("high" | "low" | "closed")[];
}

export interface HotZone {
  name: string;
  confidence: number;
  tempEau: number;
  courant: number;
  rendement: string;
}

export interface QuotaGIE {
  id: string;
  name: string;
  port: string;
  species: string;
  used: number;
  total: number;
  alert?: boolean;
}

export interface UpcomingEvent {
  id: string;
  type: "repos" | "opening";
  title: string;
  date: string;
  zone: string;
}

export interface WeatherAlert {
  id: string;
  type: "temperature" | "repos";
  title: string;
  description: string;
  severity: "warning" | "info";
}

export const speciesFilters = [
  { id: "all", label: "Toutes les espèces" },
  { id: "sardinelle", label: "Sardinelle", icon: "fish" },
  { id: "thon", label: "Thon Rouge", icon: "fish" },
  { id: "crevette", label: "Crevette", icon: "shrimp" },
  { id: "cephalopodes", label: "Céphalopodes", icon: "octopus" },
];

export const seasonCalendar: SeasonData[] = [
  {
    species: "Sardinelle",
    months: ["low", "low", "high", "high", "high", "high", "closed", "closed", "high", "high", "low", "low"],
  },
  {
    species: "Thon Rouge",
    months: ["closed", "closed", "high", "high", "high", "high", "high", "high", "low", "low", "closed", "closed"],
  },
  {
    species: "Crevette",
    months: ["high", "high", "high", "low", "low", "closed", "closed", "closed", "high", "high", "high", "high"],
  },
];

export const monthLabels = ["JAN", "FÉV", "MAR", "AVR", "MAI", "JUIN", "JUIL", "AOÛT", "SEPT", "OCT", "NOV", "DÉC"];

export const hotZone: HotZone = {
  name: "Sud-Ouest Dakar",
  confidence: 92,
  tempEau: 24.5,
  courant: 1.2,
  rendement: "+15%",
};

export const quotasGIE: QuotaGIE[] = [
  {
    id: "1",
    name: "GIE Union des Pêcheurs (Dakar)",
    port: "Port de Dakar",
    species: "Sardinelle",
    used: 740,
    total: 1200,
  },
  {
    id: "2",
    name: "Coopérative Ndeye Fatou (Saint-Louis)",
    port: "Port de St-Louis",
    species: "Thon",
    used: 480,
    total: 500,
    alert: true,
  },
  {
    id: "3",
    name: "Pêcheurs Artisans Mbour",
    port: "Port de Mbour",
    species: "Crevette",
    used: 120,
    total: 450,
  },
];

export const upcomingEvents: UpcomingEvent[] = [
  {
    id: "1",
    type: "repos",
    title: "Repos Biologique Crevette",
    date: "01 Juillet",
    zone: "Zones 1 & 2",
  },
  {
    id: "2",
    type: "opening",
    title: "Ouverture Campagne Thon",
    date: "15 Juillet",
    zone: "Zone Atlantique",
  },
];

export const weatherAlerts: WeatherAlert[] = [
  {
    id: "1",
    type: "temperature",
    title: "Température Marine",
    description: "Hausse de +1.2°C détectée au large de Saint-Louis.",
    severity: "warning",
  },
  {
    id: "2",
    type: "repos",
    title: "Repos Biologique",
    description: "Fermeture Crevette dans 4 jours.",
    severity: "info",
  },
];

export const iaLastUpdate = "06:00";
