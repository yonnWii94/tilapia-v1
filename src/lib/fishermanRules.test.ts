import { describe, it, expect } from "vitest";
import { validTrip, validLanding, vesselAvailable } from "./fishermanRules";
describe("Opérations du pêcheur", () => {
  it("enregistre le départ et un retour prévu après le départ", () => {
    const t = { destination: "Kayar", crew: "Moussa, Aliou", departure: "2026-12-08T06:00", expectedReturn: "2026-12-08T18:00" };
    expect(validTrip(t)).toBe(true); expect(validTrip({ ...t, expectedReturn: t.departure })).toBe(false);
  });
  it("ne remet pas en mer une embarcation avant son retour", () => {
    const t = { id: "t1", vesselId: "v1", crew: "Moussa", destination: "Mbour", departure: "2026-12-08T06:00", expectedReturn: "2026-12-08T18:00" };
    expect(vesselAvailable([t], "v1")).toBe(false); expect(vesselAvailable([{ ...t, returnedAt: "2026-12-08T17:00" }], "v1")).toBe(true);
  });
  it("enregistre séparément quantités et poids positifs du débarquement", () => {
    const l = { species: "Thiof", quantity: 12, weight: 24.5, place: "Quai de Mbour", at: "2026-12-08T18:00" };
    expect(validLanding(l)).toBe(true); expect(validLanding({ ...l, weight: 0 })).toBe(false); expect(validLanding({ ...l, quantity: 1.5 })).toBe(false);
  });
});