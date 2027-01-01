import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { gearTypes, weatherOptions, observationTags, fishingZones, recentTrips, userPirogues } from "@/data/logbook";
import {
  Plus,
  Ship,
  MapPin,
  Calendar,
  Clock,
  Users,
  Anchor,
  Cloud,
  Wind,
  Waves,
  Sun,
  Save,
  CheckCircle,
  FileText,
  BarChart3,
  Settings,
  Bell,
  Grid3X3,
  Box,
  Sailboat,
} from "lucide-react";

const Logbook = () => {
  const [currentStep, setCurrentStep] = useState(2);
  const [selectedGear, setSelectedGear] = useState("filet_maillant");
  const [selectedWeather, setSelectedWeather] = useState({
    sky: "Ensoleillé",
    wind: "Vent modéré",
    swell: "Houle faible",
  });
  const [selectedObservations, setSelectedObservations] = useState<string[]>([]);
  const [selectedZone, setSelectedZone] = useState(fishingZones[0]);

  const steps = [
    { id: 1, title: "Départ et Arrivée" },
    { id: 2, title: "Zone de Pêche et Engins" },
    { id: 3, title: "Météo et Observations" },
    { id: 4, title: "Captures et Validation" },
  ];

  const progress = (currentStep / steps.length) * 100;

  const toggleObservation = (id: string) => {
    setSelectedObservations((prev) =>
      prev.includes(id) ? prev.filter((o) => o !== id) : [...prev, id]
    );
  };

  const getGearIcon = (iconName: string) => {
    const icons: Record<string, React.ReactNode> = {
      Grid3X3: <Grid3X3 className="h-6 w-6" />,
      Anchor: <Anchor className="h-6 w-6" />,
      Box: <Box className="h-6 w-6" />,
      Sailboat: <Sailboat className="h-6 w-6" />,
    };
    return icons[iconName] || <Anchor className="h-6 w-6" />;
  };

  return (
    <div className="min-h-screen bg-muted/30">
        <div className="container mx-auto px-4 py-8">
          <div className="grid gap-8 lg:grid-cols-4">
            {/* Sidebar */}
            <div className="lg:col-span-1">
              <Card className="bg-white">
                <CardContent className="p-6">
                  {/* User Info */}
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold">Capitaine Diop</h3>
                    <p className="text-sm text-primary">Pirogue: {userPirogues[0].name}</p>
                  </div>

                  {/* Actions */}
                  <Button className="mb-6 w-full">
                    <Plus className="mr-2 h-4 w-4" />
                    Nouvelle Sortie
                  </Button>

                  {/* Navigation */}
                  <nav className="space-y-2">
                    <Button variant="ghost" className="w-full justify-start">
                      <Ship className="mr-3 h-4 w-4" />
                      Mes Pirogues
                    </Button>
                    <Button variant="ghost" className="w-full justify-start">
                      <MapPin className="mr-3 h-4 w-4" />
                      Zones de Pêche
                    </Button>
                    <Button variant="ghost" className="w-full justify-start">
                      <Cloud className="mr-3 h-4 w-4" />
                      Météo
                    </Button>
                  </nav>
                </CardContent>
              </Card>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              {/* Header */}
              <div className="mb-6">
                <h1 className="text-3xl font-bold text-foreground">Enregistrer une sortie de pêche</h1>
                <p className="text-muted-foreground">
                  Journal maritime officiel de la zone côtière du Sénégal.
                </p>
              </div>

              {/* Progress Card */}
              <Card className="mb-6 bg-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Progression de l'enregistrement</span>
                    <Badge variant="outline" className="text-primary border-primary">
                      Étape {currentStep} sur {steps.length}
                    </Badge>
                  </div>
                  <Progress value={progress} className="h-2" />
                  <p className="mt-2 text-sm text-muted-foreground">
                    Prochaine étape : {steps[currentStep]?.title || "Terminé"}
                  </p>
                </CardContent>
              </Card>

              {/* Step 1: Departure */}
              <Card className="mb-6 bg-white">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                      1
                    </span>
                    Départ et Arrivée
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label>Date de départ</Label>
                      <Input type="date" defaultValue="2023-10-24" />
                    </div>
                    <div>
                      <Label>Heure de départ (Port de Dakar)</Label>
                      <Input type="time" defaultValue="05:30" />
                    </div>
                    <div>
                      <Label>Heure d'arrivée prévue</Label>
                      <Input type="time" defaultValue="18:00" />
                    </div>
                    <div>
                      <Label>Équipage (nombre)</Label>
                      <Input type="number" defaultValue="4" min="1" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Step 2: Zone and Gear */}
              <Card className="mb-6 bg-white">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                      2
                    </span>
                    Zone de Pêche et Engins
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Map Preview */}
                  <div>
                    <Label>Sélectionner la zone (Carte côtière Sénégal)</Label>
                    <div className="mt-2 relative h-64 rounded-xl overflow-hidden bg-gradient-to-br from-cyan-100 to-blue-200">
                      <img
                        src="https://images.unsplash.com/photo-1524661135-423995f22d0b?w=800"
                        alt="Carte Sénégal"
                        className="h-full w-full object-cover opacity-60"
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="rounded-full bg-primary p-2 shadow-lg">
                          <MapPin className="h-6 w-6 text-primary-foreground" />
                        </div>
                      </div>
                      <div className="absolute bottom-4 left-4 rounded-lg bg-white/90 px-3 py-2 text-sm font-medium shadow">
                        Zone actuelle: {selectedZone.name}
                      </div>
                    </div>
                  </div>

                  {/* Gear Selection */}
                  <div>
                    <Label>Type d'engin utilisé</Label>
                    <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {gearTypes.map((gear) => (
                        <button
                          key={gear.id}
                          onClick={() => setSelectedGear(gear.id)}
                          className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all ${
                            selectedGear === gear.id
                              ? "border-primary bg-primary/5"
                              : "border-border hover:border-primary/50"
                          }`}
                        >
                          {getGearIcon(gear.icon)}
                          <span className="text-xs font-medium text-center">{gear.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Step 3: Weather and Observations */}
              <Card className="mb-6 bg-white">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                      3
                    </span>
                    Météo et Observations
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Weather Conditions */}
                  <div>
                    <Label>État de la mer et ciel</Label>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Badge variant="outline" className="gap-1 px-3 py-1.5 text-amber-600 border-amber-200 bg-amber-50">
                        <Sun className="h-4 w-4" />
                        {selectedWeather.sky}
                      </Badge>
                      <Badge variant="outline" className="gap-1 px-3 py-1.5">
                        <Wind className="h-4 w-4" />
                        {selectedWeather.wind}
                      </Badge>
                      <Badge variant="outline" className="gap-1 px-3 py-1.5">
                        <Waves className="h-4 w-4" />
                        {selectedWeather.swell}
                      </Badge>
                    </div>
                  </div>

                  {/* Observations */}
                  <div>
                    <Label>Observations environnementales</Label>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {observationTags.map((tag) => (
                        <Badge
                          key={tag.id}
                          variant={selectedObservations.includes(tag.id) ? "default" : "outline"}
                          className={`cursor-pointer px-3 py-1.5 ${
                            selectedObservations.includes(tag.id)
                              ? tag.positive
                                ? "bg-emerald-500"
                                : "bg-red-500"
                              : ""
                          } ${!selectedObservations.includes(tag.id) && !tag.positive ? "text-red-600 border-red-200" : ""}`}
                          onClick={() => toggleObservation(tag.id)}
                        >
                          + {tag.label}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Notes */}
                  <div>
                    <Label>Notes additionnelles</Label>
                    <Textarea
                      placeholder="(ex: bancs de thons aperçus, température de l'eau...)"
                      className="mt-2"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Action Buttons */}
              <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
                <Button variant="outline" size="lg">
                  <Save className="mr-2 h-4 w-4" />
                  Enregistrer en brouillon
                </Button>
                <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700">
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Clôturer la sortie & Générer le résumé
                </Button>
              </div>
            </div>
          </div>
        </div>
    </div>
  );
};

export default Logbook;
