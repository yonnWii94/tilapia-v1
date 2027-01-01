import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface Boat {
  id: string;
  name: string;
  captain: string;
  status: "active" | "docked" | "alert" | "offline";
  position: { lat: number; lng: number };
  speed: number;
  heading: number;
  lastUpdate: string;
  zone: "authorized" | "warning" | "restricted";
}

interface LeafletMapProps {
  boats: Boat[];
  selectedBoat: Boat | null;
  onSelectBoat: (boat: Boat) => void;
}

export function LeafletMap({ boats, selectedBoat, onSelectBoat }: LeafletMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Initialize map centered on Senegal coast
    const map = L.map(mapRef.current, {
      center: [14.7, -17.4],
      zoom: 8,
      zoomControl: true,
    });

    // Add OpenStreetMap tiles
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    // Add fishing zones
    // Authorized zone (green)
    L.circle([14.7, -17.3], {
      color: "#10B981",
      fillColor: "#10B981",
      fillOpacity: 0.1,
      radius: 30000,
    }).addTo(map).bindPopup("Zone de pêche autorisée");

    // Warning zone (orange)
    L.circle([15.0, -17.0], {
      color: "#F59E0B",
      fillColor: "#F59E0B",
      fillOpacity: 0.1,
      radius: 20000,
    }).addTo(map).bindPopup("Zone d'avertissement - Pêche réglementée");

    // Restricted zone (red)
    L.circle([14.4, -17.5], {
      color: "#EF4444",
      fillColor: "#EF4444",
      fillOpacity: 0.15,
      radius: 15000,
    }).addTo(map).bindPopup("Zone interdite - Réserve marine");

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update boat markers
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    const map = mapInstanceRef.current;

    // Remove old markers
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current.clear();

    // Add new markers
    boats.forEach((boat) => {
      const isSelected = selectedBoat?.id === boat.id;
      const isAlert = boat.status === "alert";

      // Create custom icon
      const iconHtml = `
        <div class="relative flex items-center justify-center">
          <div class="flex h-10 w-10 items-center justify-center rounded-full ${
            isAlert ? "bg-red-500 animate-pulse" : isSelected ? "bg-blue-600" : "bg-blue-500"
          } text-white shadow-lg transform ${isSelected ? "scale-125" : ""}" style="transition: transform 0.2s;">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1 .6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>
              <path d="M19.38 20A11.6 11.6 0 0 0 21 14l-9-4-9 4c0 2.9.94 5.34 2.81 7.76"/>
              <path d="M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6"/>
              <path d="M12 10v4"/>
              <path d="M12 2v3"/>
            </svg>
          </div>
          <div class="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-gray-900 px-2 py-0.5 text-[10px] text-white">
            ${boat.name}
          </div>
        </div>
      `;

      const customIcon = L.divIcon({
        html: iconHtml,
        className: "custom-boat-marker",
        iconSize: [40, 50],
        iconAnchor: [20, 25],
      });

      const marker = L.marker([boat.position.lat, boat.position.lng], {
        icon: customIcon,
      })
        .addTo(map)
        .bindPopup(`
          <div class="p-2">
            <h4 class="font-bold">${boat.name}</h4>
            <p class="text-sm">Capitaine: ${boat.captain}</p>
            <p class="text-sm">Vitesse: ${boat.speed} nœuds</p>
            <p class="text-sm">Cap: ${boat.heading}°</p>
            <p class="text-xs text-gray-500">${boat.lastUpdate}</p>
          </div>
        `)
        .on("click", () => onSelectBoat(boat));

      markersRef.current.set(boat.id, marker);
    });
  }, [boats, selectedBoat, onSelectBoat]);

  // Center on selected boat
  useEffect(() => {
    if (selectedBoat && mapInstanceRef.current) {
      mapInstanceRef.current.setView(
        [selectedBoat.position.lat, selectedBoat.position.lng],
        10,
        { animate: true }
      );
    }
  }, [selectedBoat]);

  return (
    <div ref={mapRef} className="h-full w-full rounded-xl" style={{ minHeight: "400px" }} />
  );
}
