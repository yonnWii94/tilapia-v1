import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Waves,
  Thermometer,
  Droplets,
  FlaskConical,
  AlertTriangle,
  Check,
  Wrench,
  Plus,
  Fish,
  Shell,
  MapPin,
  Download,
  FileText,
} from "lucide-react";
import {
  waterQuality,
  growthCycles,
  basins,
  sanitaryAlerts,
  feedingSchedule,
  stocks,
  farmLocation,
} from "@/data/aquaculture";
import { AquacultureMap } from "@/components/aquaculture/AquacultureMap";

export default function Aquaculture() {
  const getBasinIcon = (status: string) => {
    switch (status) {
      case "ok": return <Check className="h-4 w-4 text-white" />;
      case "alert": return <AlertTriangle className="h-4 w-4 text-white" />;
      case "maintenance": return <Wrench className="h-4 w-4 text-white" />;
      default: return <Plus className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getBasinColor = (status: string) => {
    switch (status) {
      case "ok": return "bg-primary";
      case "alert": return "bg-amber-500";
      case "maintenance": return "bg-red-500";
      default: return "bg-muted border-2 border-dashed border-muted-foreground/30";
    }
  };

  const getSpeciesIcon = (icon: string) => {
    switch (icon) {
      case "fish": return <Fish className="h-4 w-4 text-primary" />;
      case "shrimp": return <span className="text-sm">🦐</span>;
      case "shell": return <Shell className="h-4 w-4 text-teal-500" />;
      default: return <Fish className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-7xl px-4 py-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Vue d'ensemble de la ferme</h1>
            <p className="mt-1 text-muted-foreground">Surveillance IoT et prévisions de production - Somone, Sénégal</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="gap-2"><FileText className="h-4 w-4" />Rapport Sanitaire</Button>
            <Button variant="default" className="gap-2"><Download className="h-4 w-4" />Exporter Data</Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-4">
          <div className="lg:col-span-3 space-y-6">
            {/* Water Quality Cards */}
            <div className="grid gap-4 sm:grid-cols-3">
              <Card className="bg-white">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Température Moyenne</p>
                      <p className="mt-2 text-3xl font-bold">{waterQuality.temperature}°C</p>
                      <p className="mt-1 text-sm text-green-600">↗ {waterQuality.temperatureChange}%</p>
                    </div>
                    <Thermometer className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <Progress value={65} className="mt-4 h-1.5" />
                </CardContent>
              </Card>
              <Card className="bg-white">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Taux d'Oxygène</p>
                      <p className="mt-2 text-3xl font-bold">{waterQuality.oxygen} mg/L</p>
                      <p className="mt-1 text-sm text-red-500">↘ {Math.abs(waterQuality.oxygenChange)}%</p>
                    </div>
                    <Droplets className="h-5 w-5 text-blue-400" />
                  </div>
                  <Progress value={72} className="mt-4 h-1.5" />
                </CardContent>
              </Card>
              <Card className="bg-white">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Niveau de pH</p>
                      <p className="mt-2 text-3xl font-bold">{waterQuality.ph} pH</p>
                      <p className="mt-1 text-sm text-green-600">↘ {waterQuality.phChange}%</p>
                    </div>
                    <FlaskConical className="h-5 w-5 text-rose-400" />
                  </div>
                  <Progress value={81} className="mt-4 h-1.5" />
                </CardContent>
              </Card>
            </div>

            {/* Interactive Map */}
            <Card className="bg-white overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  <CardTitle>Carte des Bassins - {farmLocation.name}</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <AquacultureMap />
              </CardContent>
            </Card>

            {/* Growth Cycles */}
            <Card className="bg-white">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Cycles de Croissance</CardTitle>
                <Button variant="link" className="text-primary">Voir détails →</Button>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b text-left text-sm text-muted-foreground">
                        <th className="pb-3 font-medium">ESPÈCE</th>
                        <th className="pb-3 font-medium">STADE</th>
                        <th className="pb-3 font-medium">PROGRÈS</th>
                        <th className="pb-3 font-medium">RÉCOLTE EST.</th>
                        <th className="pb-3 font-medium text-right">TONNAGE</th>
                      </tr>
                    </thead>
                    <tbody>
                      {growthCycles.map((cycle) => (
                        <tr key={cycle.id} className="border-b last:border-0">
                          <td className="py-4"><div className="flex items-center gap-3">{getSpeciesIcon(cycle.icon)}<span className="font-medium">{cycle.species}</span></div></td>
                          <td className="py-4 text-muted-foreground">{cycle.stage}</td>
                          <td className="py-4"><Progress value={cycle.progress} className="h-2 w-24" /></td>
                          <td className="py-4 text-muted-foreground">{cycle.harvestDate}</td>
                          <td className="py-4 text-right font-semibold text-teal-600">{cycle.tonnage} T</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Basins Grid */}
            <Card className="bg-white">
              <CardHeader><CardTitle>Disposition des Bassins (Site Nord)</CardTitle></CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3">
                  {basins.map((basin) => (
                    <div key={basin.id} className={`flex h-16 w-16 flex-col items-center justify-center rounded-lg ${getBasinColor(basin.status)}`}>
                      <span className={`text-sm font-semibold ${basin.status === "empty" ? "text-muted-foreground" : "text-white"}`}>{basin.id}</span>
                      {getBasinIcon(basin.status)}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {sanitaryAlerts.map((alert) => (
              <Card key={alert.id} className="border-red-200 bg-red-50">
                <CardContent className="p-4">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-red-600">ALERTE SANITAIRE</p>
                      <p className="mt-1 text-sm font-medium">{alert.basin} : {alert.issue}</p>
                      <p className="mt-1 text-sm text-red-600">Intervention requise : {alert.action}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            <Card className="bg-white">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-primary"><Waves className="h-5 w-5" /><span className="font-semibold">Alimentation Auto</span></div>
                <div className="mt-4 space-y-2">
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">Prochain repas</span><span className="font-semibold text-primary">{feedingSchedule.nextFeeding} ({feedingSchedule.timeUntil})</span></div>
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">Quantité prévue</span><span className="font-semibold">{feedingSchedule.quantity} kg</span></div>
                </div>
                <Progress value={feedingSchedule.progress} className="mt-4 h-2" />
                <Button variant="outline" className="mt-4 w-full">Lancer distribution manuelle</Button>
              </CardContent>
            </Card>

            <Card className="bg-white">
              <CardContent className="p-4">
                <div className="flex items-center gap-2"><span className="text-lg">📦</span><span className="font-semibold">Suivi des Stocks</span></div>
                <div className="mt-4 space-y-4">
                  {stocks.map((stock) => (
                    <div key={stock.id}>
                      <div className="flex justify-between text-sm">
                        <span className="uppercase text-muted-foreground">{stock.name}</span>
                        <span className="font-semibold">{stock.quantity.toLocaleString()} {stock.unit === "kg" ? "KG" : "UNITS"}</span>
                      </div>
                      <Progress value={(stock.quantity / stock.capacity) * 100} className={`mt-2 h-1.5 ${stock.lowStock ? "[&>div]:bg-coral" : ""}`} />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="mt-8">
          <Button size="lg" className="gap-2"><Plus className="h-5 w-5" />Nouvelle Récolte</Button>
        </div>
      </div>
    </div>
  );
}
