export interface Truck {
  id: string;
  plate: string;
  driver: string;
  status: "en_route" | "chargement" | "livraison" | "maintenance";
  temperature: number;
  targetTemp: number;
  position: { lat: number; lng: number };
  speed: number;
  origin: string;
  destination: string;
  product: string;
  productType: "frais" | "congele" | "filets";
  tonnage: number;
  eta: string;
  alertTemp: boolean;
}

export interface Mission {
  id: string;
  truck: Truck;
  lots: { type: string; weight: number; origin: string; destination: string }[];
  startTime: string;
  endTime?: string;
  status: "planifiee" | "en_cours" | "terminee" | "alerte";
}

export const trucks: Truck[] = [
  {
    id: "1",
    plate: "DK-2044-AA",
    driver: "Mamadou Diop",
    status: "en_route",
    temperature: -22.4,
    targetTemp: -25,
    position: { lat: 14.85, lng: -16.95 },
    speed: 68,
    origin: "Dakar",
    destination: "Saint-Louis",
    product: "Poisson Congelé",
    productType: "congele",
    tonnage: 8.5,
    eta: "14:30",
    alertTemp: false,
  },
  {
    id: "2",
    plate: "SL-8921-X",
    driver: "Ibrahima Sall",
    status: "en_route",
    temperature: 5.8,
    targetTemp: 2,
    position: { lat: 14.42, lng: -16.97 },
    speed: 45,
    origin: "Mbour",
    destination: "Dakar",
    product: "Poisson Frais",
    productType: "frais",
    tonnage: 6.2,
    eta: "12:15",
    alertTemp: true,
  },
  {
    id: "3",
    plate: "DK-7711-BC",
    driver: "Ousmane Wade",
    status: "chargement",
    temperature: -12.0,
    targetTemp: -18,
    position: { lat: 14.69, lng: -17.44 },
    speed: 0,
    origin: "Dakar",
    destination: "Ziguinchor",
    product: "Filets Congelés",
    productType: "filets",
    tonnage: 12.0,
    eta: "18:00",
    alertTemp: false,
  },
  {
    id: "4",
    plate: "DK-102-LM",
    driver: "Cheikh Ndiaye",
    status: "en_route",
    temperature: -18.2,
    targetTemp: -20,
    position: { lat: 15.12, lng: -16.45 },
    speed: 72,
    origin: "Dakar",
    destination: "Saint-Louis",
    product: "Crevettes Congelées",
    productType: "congele",
    tonnage: 5.8,
    eta: "15:45",
    alertTemp: false,
  },
];

export const pendingLots = [
  {
    id: "1",
    type: "Poisson Frais",
    weight: 12.5,
    origin: "Quai 4 - Port de Dakar",
    destination: "Usine Thiaroye",
  },
  {
    id: "2",
    type: "Congelé",
    weight: 8.2,
    origin: "Entrepôt Mbour",
    destination: "Export Port Dakar",
  },
  {
    id: "3",
    type: "Poisson Frais",
    weight: 6.0,
    origin: "Quai 2 - Joal",
    destination: "Marché Sandaga",
  },
];

export const logisticsStats = {
  trucksOnRoute: 24,
  tempAlerts: 2,
  plannedMissions: 15,
  totalVolume: 120.4,
};
