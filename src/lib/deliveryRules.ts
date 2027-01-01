export const RECEIPT_OUTCOMES = ["Commande conforme", "Quantité incorrecte", "Produit endommagé", "Produit non conforme à la description", "Livraison incomplète"] as const;
export const RATING_CRITERIA = ["Le vendeur", "La qualité du produit", "La fraîcheur constatée", "Le respect des quantités", "La livraison", "L'emballage"] as const;
export type ReceiptOutcome = typeof RECEIPT_OUTCOMES[number];
export type DeliveryStage = "proposee" | "acceptee" | "ramassee" | "en_route" | "remise";
export const STAGES: DeliveryStage[] = ["proposee", "acceptee", "ramassee", "en_route", "remise"];
export const STAGE_LABELS: Record<DeliveryStage, string> = { proposee: "Mission proposée", acceptee: "Mission acceptée", ramassee: "Chargement effectué", en_route: "En route", remise: "Remise au client" };
export interface DeliveryMission {
 id: string; orderId: string; sellerId: string; carrierId: string; carrierName: string; driverId?: string;
 pickup: string; destination: string; quantity: number; productType: string; instructions: string;
 minTemp: number; maxTemp: number; fee: number; stage: DeliveryStage;
 position?: {lat: number; lng: number; at: string; accuracy: number};
 temperatures: {value: number; at: string; source: "manuel" | "capteur"}[];
 steps: {stage: DeliveryStage; at: string}[]; proof?: {recipient: string; at: string};
}
export function temperatureAlert(value: number, min: number, max: number) { return Number.isFinite(value) && (value < min || value > max); }
export function canAdvance(stage: DeliveryStage, next: DeliveryStage) { return STAGES.indexOf(next) === STAGES.indexOf(stage) + 1; }
export function receiptAllowed(order: {buyerId: string; status: string; receipt?: unknown}, buyerId: string) { return order.buyerId === buyerId && order.status === "livree" && !order.receipt; }
export function validRatings(ratings: number[]) { return ratings.length === 6 && ratings.every(n => Number.isInteger(n) && n >= 1 && n <= 5); }
export function qrMatches(text: string, orderId: string, token: string) { return text === `HALIEUTIQUE:RECEPTION:${orderId}:${token}`; }
export function coldChainRate(missions: Pick<DeliveryMission, "minTemp" | "maxTemp" | "temperatures">[]) {
 const readings=missions.flatMap(m=>m.temperatures.map(t=>({...t,min:m.minTemp,max:m.maxTemp})));
 if(!readings.length)return null;
 return Math.round(readings.filter(t=>!temperatureAlert(t.value,t.min,t.max)).length/readings.length*100);
}
