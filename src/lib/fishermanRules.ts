export interface Vessel { id: string; name: string; type: string; registration: string; engine: string; capacity: number; equipment: string; }
export interface SeaTrip { id: string; vesselId: string; destination: string; crew: string; departure: string; expectedReturn: string; returnedAt?: string; }
export interface Landing { id: string; tripId: string; species: string; quantity: number; weight: number; at: string; place: string; photos: string[]; productId?: string; lotId?: string; }
export interface Incident { id: string; at: string; location: string; description: string; resolvedAt?: string; }
export interface FishermanRecords {
  profile: { professionalCard: string; organization: string; crew: string; };
  vessels: Vessel[]; trips: SeaTrip[]; landings: Landing[];
  safety: { contactName: string; contactPhone: string; equipment: string; };
  incidents: Incident[];
}
export const emptyFishermanRecords: FishermanRecords = {
  profile: { professionalCard: "", organization: "", crew: "" }, vessels: [], trips: [], landings: [],
  safety: { contactName: "", contactPhone: "", equipment: "" }, incidents: [],
};
export function validTrip(trip: Pick<SeaTrip, "departure" | "expectedReturn" | "destination" | "crew">) {
  return !!trip.destination.trim() && !!trip.crew.trim() && Number.isFinite(Date.parse(trip.departure)) && Date.parse(trip.expectedReturn) > Date.parse(trip.departure);
}
export function vesselAvailable(trips: SeaTrip[], vesselId: string) { return !trips.some(t => t.vesselId === vesselId && !t.returnedAt); }
export function validLanding(landing: Pick<Landing, "quantity" | "weight" | "species" | "place" | "at">) {
  return Number.isInteger(landing.quantity) && landing.quantity > 0 && Number.isFinite(landing.weight) && landing.weight > 0 && !!landing.species.trim() && !!landing.place.trim() && Number.isFinite(Date.parse(landing.at));
}