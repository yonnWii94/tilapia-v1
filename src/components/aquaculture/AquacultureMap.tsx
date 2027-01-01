import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface BasinLocation {
  id: string;
  name: string;
  lat: number;
  lng: number;
  species: string;
  status: "ok" | "alert" | "maintenance";
}

const basinLocations: BasinLocation[] = [
  { id: "B01", name: "Bassin Nord 1", lat: 14.4839, lng: -17.0706, species: "Tilapia", status: "ok" },
  { id: "B02", name: "Bassin Nord 2", lat: 14.4860, lng: -17.0680, species: "Tilapia", status: "ok" },
  { id: "B03", name: "Bassin Crevettes", lat: 14.4820, lng: -17.0730, species: "Crevettes Tigrées", status: "ok" },
  { id: "B04", name: "Bassin Alerte", lat: 14.4850, lng: -17.0650, species: "Tilapia", status: "alert" },
  { id: "B05", name: "Bassin Huîtres", lat: 14.4800, lng: -17.0760, species: "Huîtres", status: "ok" },
  { id: "B06", name: "Bassin Maintenance", lat: 14.4870, lng: -17.0620, species: "-", status: "maintenance" },
];

export function AquacultureMap() {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current, {
      center: [14.4839, -17.0706],
      zoom: 15,
      zoomControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    // Farm perimeter
    L.circle([14.4839, -17.0706], {
      color: "#0EA5E9",
      fillColor: "#0EA5E9",
      fillOpacity: 0.08,
      radius: 500,
    }).addTo(map).bindPopup("Périmètre de la Ferme - Somone");

    // Basin markers
    basinLocations.forEach((basin) => {
      const color = basin.status === "ok" ? "#10B981" : basin.status === "alert" ? "#F59E0B" : "#EF4444";

      const iconHtml = `
        <div class="flex h-8 w-8 items-center justify-center rounded-full shadow-lg" style="background:${color}">
          <span style="color:white;font-size:10px;font-weight:bold">${basin.id.replace("B0", "")}</span>
        </div>
      `;

      L.marker([basin.lat, basin.lng], {
        icon: L.divIcon({ html: iconHtml, className: "custom-boat-marker", iconSize: [32, 32], iconAnchor: [16, 16] }),
      })
        .addTo(map)
        .bindPopup(`
          <div style="padding:8px">
            <h4 style="font-weight:bold;margin:0">${basin.name}</h4>
            <p style="margin:4px 0 0;font-size:13px">Espèce: ${basin.species}</p>
            <p style="margin:2px 0 0;font-size:12px;color:${color}">Statut: ${basin.status === "ok" ? "Normal" : basin.status === "alert" ? "Alerte" : "Maintenance"}</p>
          </div>
        `);
    });

    mapInstanceRef.current = map;
    return () => { map.remove(); mapInstanceRef.current = null; };
  }, []);

  return <div ref={mapRef} className="h-full w-full rounded-xl" style={{ minHeight: "300px" }} />;
}
