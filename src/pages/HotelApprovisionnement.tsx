import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarClock, Truck, Star } from "lucide-react";

const cmds = [
  { id: "BC-2412", fournisseur: "Pirogue Ndar Guédj", produits: "Thiof 25kg, Daurade 18kg", livraison: "22/04 - 05h30", note: 4.9, statut: "Confirmée" },
  { id: "BC-2413", fournisseur: "Coopérative Joal", produits: "Sardinelle 80kg", livraison: "22/04 - 06h00", note: 4.7, statut: "En préparation" },
  { id: "BC-2414", fournisseur: "Mareyeur Soumbedioune", produits: "Crevettes 12kg, Langoustines 8kg", livraison: "23/04 - 04h45", note: 4.8, statut: "Planifiée" },
];

export default function HotelApprovisionnement() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <CalendarClock className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Approvisionnement Premium</h1>
          <p className="text-muted-foreground">Commandes récurrentes & livraisons fraîcheur</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Commandes ouvertes</p>
          <p className="text-3xl font-bold">7</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Fournisseurs actifs</p>
          <p className="text-3xl font-bold">12</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Note moyenne</p>
          <p className="text-3xl font-bold flex items-center gap-1">
            4.8 <Star className="h-6 w-6 fill-primary text-primary" />
          </p>
        </Card>
      </div>

      <div className="grid gap-4">
        {cmds.map((c) => (
          <Card key={c.id} className="p-4">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="font-mono text-sm text-muted-foreground">{c.id}</p>
                <h3 className="font-semibold">{c.fournisseur}</h3>
              </div>
              <Badge>{c.statut}</Badge>
            </div>
            <p className="text-sm mb-2">{c.produits}</p>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-muted-foreground">
                <Truck className="h-4 w-4" />
                {c.livraison}
              </span>
              <span className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-primary text-primary" />
                {c.note}
              </span>
            </div>
          </Card>
        ))}
      </div>

      <Button>Nouvelle commande récurrente</Button>
    </div>
  );
}
