import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LeafletMap } from "@/components/vms/LeafletMap";
import {
  Ship,
  AlertTriangle,
  MapPin,
  Navigation,
  Cloud,
  Thermometer,
  Wind,
  Waves,
  Radio,
  Phone,
  History,
  Settings,
  ChevronRight,
  Shield,
  Clock,
  User,
} from "lucide-react";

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

const boats: Boat[] = [
  {
    id: "1",
    name: "Le Teranga II",
    captain: "Moussa Diop",
    status: "active",
    position: { lat: 14.6928, lng: -17.4467 },
    speed: 8.5,
    heading: 45,
    lastUpdate: "Il y a 2 min",
    zone: "authorized",
  },
  {
    id: "2",
    name: "Espoir de Joal",
    captain: "Ibrahima Sarr",
    status: "active",
    position: { lat: 14.5, lng: -17.2 },
    speed: 12.3,
    heading: 180,
    lastUpdate: "Il y a 5 min",
    zone: "authorized",
  },
  {
    id: "3",
    name: "Étoile du Sud",
    captain: "Abdoulaye Fall",
    status: "alert",
    position: { lat: 14.3, lng: -17.6 },
    speed: 0,
    heading: 0,
    lastUpdate: "Il y a 15 min",
    zone: "warning",
  },
  {
    id: "4",
    name: "Pirogue Ndar",
    captain: "Alioune Ndiaye",
    status: "docked",
    position: { lat: 15.9, lng: -16.5 },
    speed: 0,
    heading: 90,
    lastUpdate: "Il y a 1h",
    zone: "authorized",
  },
];

const weatherData = {
  temperature: 26,
  windSpeed: 18,
  windDirection: "NE",
  waveHeight: 1.5,
  visibility: "Bonne",
  alert: "Vent modéré - Conditions favorables",
};

export default function VMS() {
  const [selectedBoat, setSelectedBoat] = useState<Boat | null>(boats[0]);
  const [sosActive, setSosActive] = useState(false);

  const statusColors = {
    active: "bg-success text-success-foreground",
    docked: "bg-muted text-muted-foreground",
    alert: "bg-destructive text-destructive-foreground animate-pulse",
    offline: "bg-muted text-muted-foreground",
  };

  const statusLabels = {
    active: "En mer",
    docked: "Au port",
    alert: "Alerte",
    offline: "Hors ligne",
  };

  const handleSOS = () => {
    setSosActive(true);
    setTimeout(() => setSosActive(false), 3000);
  };

  return (
    <div className="min-h-screen bg-background">
        <div className="container mx-auto max-w-7xl px-4 py-6">
          {/* Header */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground lg:text-3xl">
                Système de Localisation VMS
              </h1>
              <p className="mt-1 text-muted-foreground">
                Géolocalisation et suivi en temps réel de votre flotte
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="gap-2">
                <History className="h-4 w-4" />
                Historique
              </Button>
              <Button variant="outline" className="gap-2">
                <Settings className="h-4 w-4" />
                Paramètres
              </Button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-4">
            {/* Fleet List */}
            <div className="lg:col-span-1 space-y-4">
              <div className="rounded-xl border border-border bg-card p-4">
                <h3 className="mb-4 font-semibold text-foreground">Ma Flotte</h3>
                <div className="space-y-2">
                  {boats.map((boat) => (
                    <button
                      key={boat.id}
                      onClick={() => setSelectedBoat(boat)}
                      className={`w-full rounded-lg border p-3 text-left transition-all ${
                        selectedBoat?.id === boat.id
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-muted-foreground"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-foreground">{boat.name}</span>
                        <Badge className={statusColors[boat.status]} variant="secondary">
                          {statusLabels[boat.status]}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{boat.captain}</p>
                      <p className="text-xs text-muted-foreground">{boat.lastUpdate}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* SOS Button */}
              <Button
                variant="destructive"
                size="xl"
                className={`w-full gap-2 ${sosActive ? "animate-pulse" : ""}`}
                onClick={handleSOS}
              >
                <Radio className={`h-5 w-5 ${sosActive ? "animate-ping" : ""}`} />
                {sosActive ? "SOS ENVOYÉ !" : "BOUTON SOS"}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                Appuyez en cas d'urgence pour alerter les secours
              </p>
            </div>

            {/* Map Area */}
            <div className="lg:col-span-2 space-y-4">
              {/* Leaflet Map */}
              <div className="aspect-[4/3] overflow-hidden rounded-xl border border-border">
                <LeafletMap
                  boats={boats}
                  selectedBoat={selectedBoat}
                  onSelectBoat={setSelectedBoat}
                />
              </div>

              {/* Weather Alert */}
              <div className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                    <Cloud className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">Conditions Météo</h3>
                    <p className="text-sm text-success">{weatherData.alert}</p>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-4">
                  <div className="text-center">
                    <Thermometer className="mx-auto mb-1 h-5 w-5 text-coral" />
                    <p className="text-lg font-semibold text-foreground">{weatherData.temperature}°C</p>
                    <p className="text-xs text-muted-foreground">Température</p>
                  </div>
                  <div className="text-center">
                    <Wind className="mx-auto mb-1 h-5 w-5 text-primary" />
                    <p className="text-lg font-semibold text-foreground">{weatherData.windSpeed} km/h</p>
                    <p className="text-xs text-muted-foreground">Vent {weatherData.windDirection}</p>
                  </div>
                  <div className="text-center">
                    <Waves className="mx-auto mb-1 h-5 w-5 text-accent" />
                    <p className="text-lg font-semibold text-foreground">{weatherData.waveHeight}m</p>
                    <p className="text-xs text-muted-foreground">Vagues</p>
                  </div>
                  <div className="text-center">
                    <Shield className="mx-auto mb-1 h-5 w-5 text-success" />
                    <p className="text-lg font-semibold text-foreground">{weatherData.visibility}</p>
                    <p className="text-xs text-muted-foreground">Visibilité</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Boat Details */}
            <div className="lg:col-span-1 space-y-4">
              {selectedBoat && (
                <div className="rounded-xl border border-border bg-card p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-semibold text-foreground">{selectedBoat.name}</h3>
                    <Badge className={statusColors[selectedBoat.status]}>
                      {statusLabels[selectedBoat.status]}
                    </Badge>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary">
                        <User className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Capitaine</p>
                        <p className="font-medium text-foreground">{selectedBoat.captain}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Position</p>
                        <p className="font-medium text-foreground">
                          {selectedBoat.position.lat.toFixed(4)}°N, {Math.abs(selectedBoat.position.lng).toFixed(4)}°W
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary">
                        <Navigation className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Vitesse / Cap</p>
                        <p className="font-medium text-foreground">
                          {selectedBoat.speed} nœuds / {selectedBoat.heading}°
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Dernière mise à jour</p>
                        <p className="font-medium text-foreground">{selectedBoat.lastUpdate}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 space-y-2">
                    <Button variant="outline" className="w-full justify-between">
                      Voir le trajet
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" className="w-full justify-between gap-2">
                      <Phone className="h-4 w-4" />
                      Contacter
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}

              {/* Quick Stats */}
              <div className="rounded-xl border border-border bg-card p-5">
                <h3 className="mb-4 font-semibold text-foreground">Résumé Flotte</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-lg bg-success/10 p-3 text-center">
                    <p className="text-2xl font-bold text-success">
                      {boats.filter((b) => b.status === "active").length}
                    </p>
                    <p className="text-xs text-muted-foreground">En mer</p>
                  </div>
                  <div className="rounded-lg bg-secondary p-3 text-center">
                    <p className="text-2xl font-bold text-foreground">
                      {boats.filter((b) => b.status === "docked").length}
                    </p>
                    <p className="text-xs text-muted-foreground">Au port</p>
                  </div>
                  <div className="rounded-lg bg-destructive/10 p-3 text-center">
                    <p className="text-2xl font-bold text-destructive">
                      {boats.filter((b) => b.status === "alert").length}
                    </p>
                    <p className="text-xs text-muted-foreground">Alertes</p>
                  </div>
                  <div className="rounded-lg bg-muted p-3 text-center">
                    <p className="text-2xl font-bold text-muted-foreground">
                      {boats.length}
                    </p>
                    <p className="text-xs text-muted-foreground">Total</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
    </div>
  );
}
