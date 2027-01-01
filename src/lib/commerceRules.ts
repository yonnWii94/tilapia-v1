export type CommissionModel = "percentage" | "fixed";
export function commissionFor(total: number, model: CommissionModel, value: number) {
  if (!Number.isFinite(total) || total < 0 || !Number.isFinite(value) || value < 0 || (model === "percentage" && value > 100)) throw new Error("Commission invalide");
  return Math.min(total, Math.round(model === "percentage" ? total * value / 100 : value));
}
export function validBid(amount: number, current: number, endsAt: string, now = Date.now()) {
  return Number.isSafeInteger(amount) && amount > current && now < new Date(endsAt).getTime();
}
export function salePrice(product: { price: number; promotion?: { percent: number; endsAt: string } }, now = Date.now()) {
  const promo = product.promotion;
  return promo && new Date(promo.endsAt).getTime() > now && promo.percent > 0 && promo.percent <= 100 ? Math.round(product.price * (1 - promo.percent / 100)) : product.price;
}
export function carrierMatches(carrier: { capacity: number; regions: string[]; available: boolean; maritime?: boolean }, kg: number, city: string, maritime: boolean) {
  return carrier.available && kg > 0 && kg <= carrier.capacity && carrier.regions.some(r => r.toLowerCase() === city.trim().toLowerCase()) && (!carrier.maritime || maritime);
}
export function canCreateAuction(role?: string) { return ["mareyeur", "pecheur", "usine", "entreprise", "marches", "vendeur"].includes(role ?? ""); }
export function canRequestReturn(status: string, hasReturn: boolean) { return status === "livree" && !hasReturn; }
export type AuctionType = "anglaise" | "hollandaise" | "scellee" | "achat_immediat";
/** Prix courant d'une enchère hollandaise : baisse linéaire du prix de départ au prix plancher. */
export function dutchPrice(start: number, floor: number, startedAt: string, endsAt: string, now = Date.now()) {
  const s = new Date(startedAt).getTime(), e = new Date(endsAt).getTime();
  if (now <= s) return start;
  if (now >= e) return floor;
  return Math.round(start - (start - floor) * ((now - s) / (e - s)));
}
/** Gagnant : meilleure offre (anglaise, scellée, achat immédiat) ; première offre acceptée (hollandaise). */
export function auctionWinner<T extends { amount: number; at: string }>(type: AuctionType, bids: T[]) {
  if (!bids.length) return undefined;
  if (type === "hollandaise") return [...bids].sort((a, b) => a.at.localeCompare(b.at))[0];
  return [...bids].sort((a, b) => b.amount - a.amount || a.at.localeCompare(b.at))[0];
}
/** Règlement : commission prélevée, le vendeur est crédité du net. */
export function settle(gross: number, model: CommissionModel, value: number) {
  const fee = commissionFor(gross, model, value);
  return { gross, fee, net: gross - fee };
}
export function deliveryRate(orders: { status: string }[]) {
  const done = orders.filter(o => o.status !== "annulee");
  return done.length ? Math.round(done.filter(o => o.status === "livree").length / done.length * 100) : 0;
}
export function carrierQuote(c: { base: number; perKg: number }, kg: number) { return Math.round(c.base + c.perKg * kg); }
