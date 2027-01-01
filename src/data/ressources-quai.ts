export interface ResourceStock {
  id: string;
  name: string;
  value: number;
  unit: string;
  percentage: number;
  criticalThreshold?: string;
  alert?: boolean;
  icon: string;
}

export interface DailyConsumption {
  hour: string;
  glace: number;
  carburant: number;
}

export interface SaleRecord {
  id: string;
  time: string;
  fisher: string;
  fisherId: string;
  resource: "Glace" | "Gas-oil";
  quantity: string;
  amount: number;
  paymentMethod: "digital" | "cash";
}

export interface Resupply {
  id: string;
  type: string;
  status: "confirmed" | "en_route" | "received";
  eta: string;
  triggeredBy: string;
}

export const resourceStocks: ResourceStock[] = [
  {
    id: "1",
    name: "Stock de Glace",
    value: 12.5,
    unit: "T",
    percentage: 62,
    criticalThreshold: "Seuil critique: 5T",
    icon: "snowflake",
  },
  {
    id: "2",
    name: "Réserves Gas-oil",
    value: 4200,
    unit: "L",
    percentage: 24,
    alert: true,
    icon: "fuel",
  },
  {
    id: "3",
    name: "Autonomie Solaire",
    value: 88,
    unit: "%",
    percentage: 88,
    icon: "sun",
  },
];

export const dailyConsumption: DailyConsumption[] = [
  { hour: "06:00", glace: 120, carburant: 80 },
  { hour: "08:00", glace: 180, carburant: 150 },
  { hour: "10:00", glace: 250, carburant: 200 },
  { hour: "12:00", glace: 320, carburant: 280 },
  { hour: "14:00", glace: 380, carburant: 320 },
  { hour: "16:00", glace: 280, carburant: 220 },
  { hour: "18:00", glace: 150, carburant: 100 },
  { hour: "20:00", glace: 80, carburant: 50 },
];

export const recentSales: SaleRecord[] = [
  {
    id: "1",
    time: "08:15",
    fisher: "Bamba Sarr",
    fisherId: "#442",
    resource: "Glace",
    quantity: "500 kg",
    amount: 75000,
    paymentMethod: "digital",
  },
  {
    id: "2",
    time: "07:50",
    fisher: "Ousmane Diop",
    fisherId: "#118",
    resource: "Gas-oil",
    quantity: "120 L",
    amount: 84000,
    paymentMethod: "cash",
  },
  {
    id: "3",
    time: "07:32",
    fisher: "Moussa Gueye",
    fisherId: "#890",
    resource: "Glace",
    quantity: "200 kg",
    amount: 30000,
    paymentMethod: "digital",
  },
  {
    id: "4",
    time: "07:15",
    fisher: "Ibrahima Fall",
    fisherId: "#234",
    resource: "Gas-oil",
    quantity: "80 L",
    amount: 56000,
    paymentMethod: "cash",
  },
];

export const currentResupply: Resupply = {
  id: "1",
  type: "Gas-oil",
  status: "en_route",
  eta: "14:30 aujourd'hui",
  triggeredBy: "seuil critique",
};

export const nextIceDelivery = {
  scheduled: "Dans 48h",
};

export const quaiInfo = {
  name: "Quai Joal-Fadiouth",
  subtitle: "Sénégal • Infra Halieutique",
  systemStatus: "connected",
};
