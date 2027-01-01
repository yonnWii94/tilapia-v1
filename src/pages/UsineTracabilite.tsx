import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { QrCode, Fish, Package, Truck } from "lucide-react";

const lots = [
  { id: "LOT-2026-0421-A", espece: "Thiof", origine: "Pirogue Ndar Guédj", quai: "Saint-Louis", date: "21/04 06:12", dest: "EU - Espagne", statut: "Expédié" },
  { id: "LOT-2026-0421-B", espece: "Sardinelle", origine: "PME Diourbel", quai: "Joal", date: "21/04 08:45", dest: "Local", statut: "Transformation" },
  { id: "LOT-2026-0420-C", espece: "Thon listao", origine: "Sénégalaise de Pêche", quai: "Dakar", date: "20/04 22:30", dest: "EU - France", statut: "Stock froid" },
];

export default function UsineTracabilite() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <QrCode className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Traçabilité Lot-à-Lot</h1>
          <p className="text-muted-foreground">Conformité UE 1379/2013 — du quai au consommateur</p>
        </div>
      </div>

      <div className="grid gap-4">
        {lots.map((l) => (
          <Card key={l.id} className="p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <QrCode className="h-12 w-12 text-primary" />
                <div>
                  <p className="font-mono font-bold">{l.id}</p>
                  <p className="text-sm text-muted-foreground">{l.date}</p>
                </div>
              </div>
              <Badge>{l.statut}</Badge>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Fish className="h-4 w-4 text-muted-foreground" />
                <span>{l.espece}</span>
              </div>
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-muted-foreground" />
                <span>{l.origine}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Quai:</span>
                <span>{l.quai}</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-muted-foreground" />
                <span>{l.dest}</span>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
