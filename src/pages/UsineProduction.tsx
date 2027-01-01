import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Factory, Activity, Thermometer, Zap } from "lucide-react";

const lignes = [
  { nom: "Ligne 1 - Filetage Thiof", rendement: 87, statut: "active", temp: 4, debit: 320 },
  { nom: "Ligne 2 - Conditionnement", rendement: 72, statut: "active", temp: 2, debit: 250 },
  { nom: "Ligne 3 - Surgélation IQF", rendement: 95, statut: "active", temp: -28, debit: 410 },
  { nom: "Ligne 4 - Conserves Sardines", rendement: 0, statut: "maintenance", temp: 22, debit: 0 },
];

export default function UsineProduction() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <Factory className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Production Industrielle</h1>
          <p className="text-muted-foreground">Supervision temps réel des lignes de transformation</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: "Tonnage jour", val: "12.4 T", icon: Activity },
          { label: "Rendement", val: "84%", icon: Zap },
          { label: "Temp moyenne", val: "-7°C", icon: Thermometer },
          { label: "Lignes actives", val: "3/4", icon: Factory },
        ].map((k) => (
          <Card key={k.label} className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{k.label}</p>
                <p className="text-2xl font-bold">{k.val}</p>
              </div>
              <k.icon className="h-8 w-8 text-primary opacity-50" />
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-4">
        {lignes.map((l) => (
          <Card key={l.nom} className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">{l.nom}</h3>
              <Badge variant={l.statut === "active" ? "default" : "secondary"}>{l.statut}</Badge>
            </div>
            <Progress value={l.rendement} className="mb-2" />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Rendement: {l.rendement}%</span>
              <span>Température: {l.temp}°C</span>
              <span>Débit: {l.debit} kg/h</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
