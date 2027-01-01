export interface WeatherZone {
  id: string;
  name: string;
  image: string;
  waves: string;
  temp: string;
  alert?: string;
}

export interface TideData {
  day: string;
  date: number;
  highTide: { time: string; height: number };
  lowTide: { time: string; height: number };
  coefficient: number;
}

export const weatherZones: Omit<WeatherZone, "image">[] = [
  { id: "dakar", name: "Dakar - Port Autonome", waves: "1.2m", temp: "22°C" },
  { id: "saint-louis", name: "Saint-Louis - Estuaire", waves: "1.8m", temp: "21°C", alert: "Houle de barre" },
  { id: "casamance", name: "Ziguinchor - Casamance", waves: "0.4m", temp: "24°C" },
  { id: "cap-skirring", name: "Cap Skirring - Sud", waves: "0.8m", temp: "23°C" },
];

export const tideData: TideData[] = [
  { day: "LUN", date: 12, highTide: { time: "10:35", height: 1.65 }, lowTide: { time: "04:12", height: 0.45 }, coefficient: 82 },
  { day: "MAR", date: 13, highTide: { time: "11:20", height: 1.58 }, lowTide: { time: "05:00", height: 0.52 }, coefficient: 78 },
  { day: "MER", date: 14, highTide: { time: "12:05", height: 1.48 }, lowTide: { time: "05:45", height: 0.61 }, coefficient: 72 },
  { day: "JEU", date: 15, highTide: { time: "12:50", height: 1.38 }, lowTide: { time: "06:30", height: 0.70 }, coefficient: 65 },
  { day: "VEN", date: 16, highTide: { time: "13:35", height: 1.30 }, lowTide: { time: "07:15", height: 0.78 }, coefficient: 58 },
  { day: "SAM", date: 17, highTide: { time: "14:20", height: 1.25 }, lowTide: { time: "08:00", height: 0.82 }, coefficient: 52 },
  { day: "DIM", date: 18, highTide: { time: "15:05", height: 1.22 }, lowTide: { time: "08:45", height: 0.85 }, coefficient: 48 },
];

export const currentWeather = {
  wind: { speed: 15, direction: "Nord-Est (Alizés)", level: "MODÉRÉ" },
  waves: { height: 1.8, type: "Houle longue de NO", period: "12s", level: "PRUDENCE" },
  visibility: { temp: 22, range: "> 10 NM", sky: "Ciel dégagé" },
};

export const emergencyContacts = [
  { name: "COSEM Dakar", number: "1515" },
  { name: "Protection Civile", number: "18" },
];
