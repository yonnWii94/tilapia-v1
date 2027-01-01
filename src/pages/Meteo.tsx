import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Wind,
  Waves,
  Thermometer,
  Eye,
  Sun,
  Sunset,
  Download,
  Bell,
  MapPin,
  Phone,
  ChevronRight,
  CheckCircle,
  AlertTriangle,
  Search,
} from "lucide-react";
import { tideData, currentWeather, emergencyContacts, weatherZones } from "@/data/weather";

import zoneDakarImg from "@/assets/zone-dakar.jpg";
import zoneSaintLouisImg from "@/assets/zone-saint-louis.jpg";
import zoneCasamanceImg from "@/assets/zone-casamance.jpg";
import zoneCapSkirringImg from "@/assets/zone-cap-skirring.jpg";

const zoneImages: Record<string, string> = {
  dakar: zoneDakarImg,
  "saint-louis": zoneSaintLouisImg,
  casamance: zoneCasamanceImg,
  "cap-skirring": zoneCapSkirringImg,
};

const zoneTabs = [
  { id: "dakar", label: "Dakar (Cap-Vert)" },
  { id: "saint-louis", label: "Saint-Louis" },
  { id: "mbour", label: "Mbour / Petite Côte" },
  { id: "casamance", label: "Ziguinchor (Casamance)" },
];

export default function Meteo() {
  const [selectedZone, setSelectedZone] = useState("dakar");

  const getLevelColor = (level: string) => {
    switch (level) {
      case "MODÉRÉ":
        return "bg-primary text-primary-foreground";
      case "PRUDENCE":
        return "bg-coral text-white";
      case "DANGER":
        return "bg-destructive text-destructive-foreground";
      default:
        return "bg-success text-success-foreground";
    }
  };

  return (
    <div className="min-h-screen bg-background">
        <div className="container mx-auto max-w-7xl px-4 py-6">
          {/* Header */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground lg:text-3xl">
                Météo Marine et Marées
              </h1>
              <p className="mt-1 text-muted-foreground">
                Données en temps réel pour la sécurité des côtes sénégalaises — Mis à jour à 08:45
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="gap-2">
                <Download className="h-4 w-4" />
                PDF Calendrier
              </Button>
              <Button className="gap-2">
                <Bell className="h-4 w-4" />
                Activer Alertes
              </Button>
            </div>
          </div>

          {/* Zone Tabs */}
          <div className="mb-6 flex overflow-x-auto rounded-xl border border-border bg-card p-1">
            {zoneTabs.map((zone) => (
              <button
                key={zone.id}
                onClick={() => setSelectedZone(zone.id)}
                className={`flex-1 whitespace-nowrap rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  selectedZone === zone.id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {selectedZone === zone.id && <MapPin className="mr-2 inline h-4 w-4" />}
                {zone.label}
              </button>
            ))}
          </div>

          {/* Weather Cards */}
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            {/* Wind */}
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <Wind className="h-6 w-6 text-primary" />
                </div>
                <Badge className={getLevelColor(currentWeather.wind.level)}>
                  {currentWeather.wind.level}
                </Badge>
              </div>
              <p className="text-xs font-medium text-primary uppercase mb-1">VENT</p>
              <p className="text-3xl font-bold text-foreground mb-1">
                {currentWeather.wind.speed} <span className="text-lg font-normal">km/h</span>
              </p>
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <span className="text-primary">↗</span>
                Direction {currentWeather.wind.direction}
              </p>
            </div>

            {/* Waves */}
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10">
                  <Waves className="h-6 w-6 text-accent" />
                </div>
                <Badge className={getLevelColor(currentWeather.waves.level)}>
                  {currentWeather.waves.level}
                </Badge>
              </div>
              <p className="text-xs font-medium text-primary uppercase mb-1">VAGUES</p>
              <p className="text-3xl font-bold text-foreground mb-1">
                {currentWeather.waves.height} <span className="text-lg font-normal">mètres</span>
              </p>
              <p className="text-sm text-muted-foreground">
                {currentWeather.waves.type} • Période: {currentWeather.waves.period}
              </p>
            </div>

            {/* Visibility */}
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-success/10">
                  <Eye className="h-6 w-6 text-success" />
                </div>
              </div>
              <p className="text-xs font-medium text-primary uppercase mb-1">EAU & VISIBILITÉ</p>
              <p className="text-3xl font-bold text-foreground mb-1">
                {currentWeather.visibility.temp} <span className="text-lg font-normal">°C</span>
              </p>
              <p className="text-sm text-muted-foreground">
                Visibilité: {currentWeather.visibility.range} • {currentWeather.visibility.sky}
              </p>
            </div>
          </div>

          {/* Tide Calendar */}
          <div className="mb-6 rounded-xl border border-border bg-card p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">
                Calendrier des Marées (7 Jours)
              </h2>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="h-2 w-2 rounded-full bg-primary" />
                Dakar Port Autonome
              </div>
            </div>

            {/* Tide Visualization */}
            <div className="relative mb-4 overflow-hidden rounded-lg bg-gradient-to-b from-primary/5 to-primary/20 p-4">
              <div className="grid grid-cols-7 gap-2">
                {tideData.map((day, index) => (
                  <div key={day.day} className="text-center">
                    <p className={`text-xs font-medium mb-2 ${index === 0 ? "text-primary" : "text-muted-foreground"}`}>
                      {day.day} {day.date}
                    </p>
                    <div className="relative h-32 flex flex-col justify-between">
                      {/* Low tide marker */}
                      <div
                        className="absolute left-1/2 -translate-x-1/2"
                        style={{ top: `${100 - (day.lowTide.height / 2) * 100}%` }}
                      >
                        <div className="text-center">
                          <p className="text-xs font-bold text-primary">{day.lowTide.height}m</p>
                          <p className="text-[10px] text-muted-foreground">{day.lowTide.time}</p>
                        </div>
                      </div>
                      {/* High tide marker */}
                      <div
                        className="absolute left-1/2 -translate-x-1/2"
                        style={{ bottom: `${100 - (day.highTide.height / 2) * 100}%` }}
                      >
                        <div className="text-center">
                          <p className="text-xs font-bold text-primary">{day.highTide.height}m</p>
                          <p className="text-[10px] text-muted-foreground">{day.highTide.time}</p>
                        </div>
                      </div>
                      {index === 0 && (
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2">
                          <Badge className="bg-primary text-[10px]">Coeff: {day.coefficient}</Badge>
                        </div>
                      )}
                    </div>
                    {/* Wave visualization */}
                    <svg className="w-full h-8 mt-2" viewBox="0 0 100 20">
                      <path
                        d={`M0,10 Q25,${5 - index},50,10 T100,10`}
                        fill="none"
                        stroke="hsl(var(--primary))"
                        strokeWidth="2"
                        opacity={1 - index * 0.1}
                      />
                    </svg>
                  </div>
                ))}
              </div>
            </div>

            {/* Sun & Tide Info */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
              <div className="flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Prochaine Marée:</span>
                  <span className="font-medium text-primary">
                    Haute à {tideData[0].highTide.time} ({tideData[0].highTide.height}m)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Sun className="h-4 w-4 text-coral" />
                  <span className="text-sm"><strong>Lever du soleil:</strong> 06:42</span>
                </div>
                <div className="flex items-center gap-2">
                  <Sunset className="h-4 w-4 text-coral" />
                  <span className="text-sm"><strong>Coucher du soleil:</strong> 19:15</span>
                </div>
              </div>
              <Button variant="link" className="text-primary gap-1">
                Voir les détails horaires <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Advice & Emergency */}
          <div className="mb-6 grid gap-4 lg:grid-cols-3">
            {/* Fishing Advice */}
            <div className="lg:col-span-2 rounded-xl border border-border bg-card p-5">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-success/10 shrink-0">
                  <CheckCircle className="h-6 w-6 text-success" />
                </div>
                <div>
                  <h3 className="font-semibold text-primary mb-2">
                    Conseils de sortie - Artisans & Plaisance
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    Les conditions actuelles sont <span className="text-success font-semibold">favorables</span> pour 
                    la pêche artisanale et les sorties en mer. La houle est stable mais attention au 
                    renforcement du vent prévu en fin d'après-midi.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className="gap-1">
                      <span className="h-2 w-2 rounded-full bg-success" />
                      Gilet obligatoire
                    </Badge>
                    <Badge variant="outline" className="gap-1">
                      <span className="h-2 w-2 rounded-full bg-success" />
                      Radio VHF Canal 16
                    </Badge>
                  </div>
                </div>
              </div>
            </div>

            {/* Emergency Contacts */}
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-5">
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle className="h-5 w-5 text-destructive" />
                <h3 className="font-semibold text-foreground">Urgence en Mer</h3>
              </div>
              <p className="text-xs text-muted-foreground mb-4">
                Contactez les secours maritimes (H24)
              </p>
              <div className="space-y-2">
                {emergencyContacts.map((contact) => (
                  <div
                    key={contact.name}
                    className="flex items-center justify-between rounded-lg bg-card p-3"
                  >
                    <span className="text-sm text-foreground">{contact.name}</span>
                    <span className="text-lg font-bold text-destructive">{contact.number}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Zone Cards */}
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">
              Conditions Observées par Zone
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {weatherZones.map((zone) => (
                <div
                  key={zone.id}
                  className="group overflow-hidden rounded-xl border border-border bg-card"
                >
                  <div className="aspect-video overflow-hidden">
                    <img
                      src={zoneImages[zone.id] || zoneDakarImg}
                      alt={zone.name}
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3">
                    <h3 className="font-medium text-foreground text-sm">{zone.name}</h3>
                    {zone.alert ? (
                      <p className="text-xs text-coral">
                        Alerte: {zone.alert}
                      </p>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        Vagues: {zone.waves} | Temp: {zone.temp}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
    </div>
  );
}
