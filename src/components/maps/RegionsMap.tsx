import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { regionsSenegal, RegionPole } from "@/data/regions-senegal";

interface Props {
  onSelect?: (r: RegionPole) => void;
  phaseFilter?: 1 | 2 | 3 | "all";
  height?: string;
}

const phaseColor = { 1: "#0ea5e9", 2: "#10b981", 3: "#f59e0b" };

export function RegionsMap({ onSelect, phaseFilter = "all", height = "500px" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!ref.current || mapRef.current) return;
    const map = L.map(ref.current, { center: [14.5, -15.5], zoom: 7 });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OSM" }).addTo(map);
    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; };
  }, []);

  useEffect(() => {
    const map = mapRef.current; if (!map) return;
    map.eachLayer((l) => { if ((l as any).options?.isPoleMarker) map.removeLayer(l); });
    regionsSenegal.filter(r => phaseFilter === "all" || r.phase === phaseFilter).forEach((r) => {
      const m = L.circleMarker(r.position, {
        radius: 10 + Object.values(r.poles).filter(Boolean).length,
        color: phaseColor[r.phase],
        fillColor: phaseColor[r.phase],
        fillOpacity: 0.6,
        weight: 2,
      });
      (m.options as any).isPoleMarker = true;
      const activePoles = Object.entries(r.poles).filter(([_, v]) => v).map(([k]) => k).join(", ");
      m.bindPopup(`<b>${r.ville}</b> (Phase ${r.phase})<br/>${r.region}<br/><small>${r.description}</small><br/><b>Pôles:</b> ${activePoles}<br/><b>Ambassadeurs:</b> ${r.ambassadeurs}`);
      m.on("click", () => onSelect?.(r));
      m.addTo(map);
    });
  }, [phaseFilter, onSelect]);

  return <div ref={ref} style={{ height, width: "100%" }} className="rounded-lg border" />;
}
