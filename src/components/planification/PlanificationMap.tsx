import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface FishingZone {
  id: string;
  name: string;
  lat: number;
  lng: number;
  radius: number;
  type: "recommended" | "restricted" | "repos";
  species: string;
  confidence?: number;
}

const fishingZones: FishingZone[] = [
  { id: "1", name: "Zone Sardinelle - Kayar", lat: 14.92, lng: -17.50, radius: 15000, type: "recommended", species: "Sardinelle", confidence: 92 },
  { id: "2", name: "Zone Thon - Sud-Ouest Dakar", lat: 14.55, lng: -17.60, radius: 20000, type: "recommended", species: "Thon Rouge", confidence: 87 },
  { id: "3", name: "Zone Crevettes - Casamance", lat: 12.58, lng: -16.70, radius: 18000, type: "recommended", species: "Crevettes", confidence: 78 },
  { id: "4", name: "Repos Biologique - Joal", lat: 14.16, lng: -16.85, radius: 12000, type: "repos", species: "Multi-espèces" },
  { id: "5", name: "Zone Protégée - Bamboung", lat: 13.80, lng: -16.55, radius: 8000, type: "restricted", species: "Réserve Marine" },
  { id: "6", name: "Zone Poulpe - Mbour", lat: 14.40, lng: -17.10, radius: 10000, type: "recommended", species: "Poulpe", confidence: 85 },
];

export function PlanificationMap() {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current, {
      center: [14.0, -17.0],
      zoom: 7,
      zoomControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    fishingZones.forEach((zone) => {
      const color = zone.type === "recommended" ? "#10B981" : zone.type === "repos" ? "#F59E0B" : "#EF4444";

      L.circle([zone.lat, zone.lng], {
        color,
        fillColor: color,
        fillOpacity: 0.15,
        radius: zone.radius,
        weight: 2,
      })
        .addTo(map)
        .bindPopup(`
          <div style="padding:8px;min-width:180px">
            <h4 style="font-weight:bold;margin:0;color:${color}">${zone.name}</h4>
            <p style="margin:4px 0 0;font-size:13px">Espèce: ${zone.species}</p>
            ${zone.confidence ? `<p style="margin:2px 0 0;font-size:12px;color:#10B981">Confiance IA: ${zone.confidence}%</p>` : ""}
            <p style="margin:2px 0 0;font-size:11px;color:#888">${
              zone.type === "recommended" ? "✅ Pêche recommandée" : zone.type === "repos" ? "⚠️ Repos biologique" : "🚫 Zone protégée"
            }</p>
          </div>
        `);

      // Add label
      L.marker([zone.lat, zone.lng], {
        icon: L.divIcon({
          html: `<div style="background:${color};color:white;padding:2px 8px;border-radius:12px;font-size:11px;font-weight:600;white-space:nowrap">${zone.species}${zone.confidence ? ` ${zone.confidence}%` : ""}</div>`,
          className: "custom-boat-marker",
          iconAnchor: [40, 10],
        }),
      }).addTo(map);
    });

    mapInstanceRef.current = map;
    return () => { map.remove(); mapInstanceRef.current = null; };
  }, []);

  return <div ref={mapRef} className="h-full w-full rounded-xl" style={{ minHeight: "400px" }} />;
}
