import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShieldCheck, AlertTriangle, CheckCircle2, FileText } from "lucide-react";

const ccp = [
  { id: "CCP-1", nom: "Réception matière première", limite: "≤ 4°C", actuel: "3.2°C", conforme: true },
  { id: "CCP-2", nom: "Stockage froid positif", limite: "0–4°C", actuel: "2.8°C", conforme: true },
  { id: "CCP-3", nom: "Surgélation IQF", limite: "≤ -18°C cœur", actuel: "-22°C", conforme: true },
  { id: "CCP-4", nom: "Détection métaux", limite: "Ø 1.5mm Fe", actuel: "OK", conforme: true },
  { id: "CCP-5", nom: "Fumage à froid", limite: "≤ 28°C / 4h", actuel: "31°C", conforme: false },
];

export default function UsineQualiteHACCP() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <ShieldCheck className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Qualité & HACCP</h1>
          <p className="text-muted-foreground">Suivi des points critiques de contrôle</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">CCP conformes</p>
          <p className="text-3xl font-bold text-primary">4 / 5</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Non-conformités (30j)</p>
          <p className="text-3xl font-bold text-destructive">3</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Audit ISO 22000</p>
          <p className="text-3xl font-bold">15 mai</p>
        </Card>
      </div>

      <div className="grid gap-3">
        {ccp.map((c) => (
          <Card key={c.id} className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {c.conforme ? (
                <CheckCircle2 className="h-6 w-6 text-primary" />
              ) : (
                <AlertTriangle className="h-6 w-6 text-destructive" />
              )}
              <div>
                <p className="font-semibold">{c.id} — {c.nom}</p>
                <p className="text-sm text-muted-foreground">Limite: {c.limite} • Mesuré: {c.actuel}</p>
              </div>
            </div>
            <Badge variant={c.conforme ? "default" : "destructive"}>
              {c.conforme ? "Conforme" : "Action requise"}
            </Badge>
          </Card>
        ))}
      </div>

      <Button>
        <FileText className="h-4 w-4 mr-2" />
        Générer rapport HACCP mensuel
      </Button>
    </div>
  );
}
