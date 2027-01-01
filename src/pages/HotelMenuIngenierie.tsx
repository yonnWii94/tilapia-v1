import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChefHat, TrendingUp, DollarSign } from "lucide-react";

const plats = [
  { nom: "Thieboudienne royal", cout: 2400, prix: 8500, marge: 71, popularite: 92, dispo: true },
  { nom: "Filet de mérou grillé", cout: 4200, prix: 12000, marge: 65, popularite: 78, dispo: true },
  { nom: "Carpaccio de daurade", cout: 3100, prix: 9500, marge: 67, popularite: 64, dispo: false },
  { nom: "Brochettes de crevettes", cout: 2800, prix: 7800, marge: 64, popularite: 85, dispo: true },
];

export default function HotelMenuIngenierie() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <ChefHat className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Ingénierie de Menu</h1>
          <p className="text-muted-foreground">Optimisation des plats à base de produits frais</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Marge moyenne</p>
          <p className="text-3xl font-bold text-primary">66.7%</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">CA poisson (mois)</p>
          <p className="text-3xl font-bold">3.2M FCFA</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Plats stars</p>
          <p className="text-3xl font-bold">4</p>
        </Card>
      </div>

      <div className="grid gap-4">
        {plats.map((p) => (
          <Card key={p.nom} className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">{p.nom}</h3>
              <Badge variant={p.dispo ? "default" : "secondary"}>
                {p.dispo ? "À la carte" : "Rupture matière"}
              </Badge>
            </div>
            <div className="grid grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Coût matière</p>
                <p className="font-semibold">{p.cout.toLocaleString()} FCFA</p>
              </div>
              <div>
                <p className="text-muted-foreground">Prix vente</p>
                <p className="font-semibold">{p.prix.toLocaleString()} FCFA</p>
              </div>
              <div>
                <p className="text-muted-foreground flex items-center gap-1">
                  <DollarSign className="h-3 w-3" />Marge
                </p>
                <p className="font-semibold text-primary">{p.marge}%</p>
              </div>
              <div>
                <p className="text-muted-foreground flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />Popularité
                </p>
                <p className="font-semibold">{p.popularite}%</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Button>Recalculer marges (cours du jour)</Button>
    </div>
  );
}
