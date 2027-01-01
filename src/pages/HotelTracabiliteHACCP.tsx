import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { QrCode, ShieldCheck, AlertTriangle, ChevronRight, Fish, Truck, ChefHat } from "lucide-react";

interface Lot {
  id: string;
  espece: string;
  bateau: string;
  capture: string;
  tempC: number;
  haccp: "Conforme" | "Surveillance" | "Non conforme";
  origine: string;
}

interface PlatLie {
  plat: string;
  lots: string[];
  service: string;
}

const lots: Lot[] = [
  { id: "LOT-2401", espece: "Thiof", bateau: "Pirogue Aïssa", capture: "2026-04-19", tempC: 2, haccp: "Conforme", origine: "Mbour" },
  { id: "LOT-2402", espece: "Capitaine", bateau: "Pirogue Ndar", capture: "2026-04-20", tempC: 3, haccp: "Conforme", origine: "Saint-Louis" },
  { id: "LOT-2403", espece: "Dorade", bateau: "Chalutier Téranga", capture: "2026-04-18", tempC: 5, haccp: "Surveillance", origine: "Joal" },
  { id: "LOT-2404", espece: "Crevettes", bateau: "Aquaferme Sine", capture: "2026-04-20", tempC: 2, haccp: "Conforme", origine: "Fatick" },
  { id: "LOT-2405", espece: "Espadon", bateau: "Senne Kayar", capture: "2026-04-17", tempC: 6, haccp: "Non conforme", origine: "Kayar" },
];

const plats: PlatLie[] = [
  { plat: "Thiof braisé sauce yassa", lots: ["LOT-2401"], service: "Déjeuner" },
  { plat: "Capitaine façon thiéboudienne", lots: ["LOT-2402"], service: "Dîner" },
  { plat: "Dorade royale au four", lots: ["LOT-2403"], service: "Déjeuner" },
  { plat: "Risotto crevettes safran", lots: ["LOT-2404"], service: "Dîner" },
  { plat: "Espadon mi-cuit sésame", lots: ["LOT-2405"], service: "Dîner" },
];

const haccpColor = (h: Lot["haccp"]) =>
  h === "Conforme" ? "bg-primary" : h === "Surveillance" ? "bg-amber-500" : "bg-destructive";

export default function HotelTracabiliteHACCP() {
  const [selected, setSelected] = useState<PlatLie | null>(plats[0]);

  const lotsDuPlat = selected ? lots.filter((l) => selected.lots.includes(l.id)) : [];
  const statutGlobal: Lot["haccp"] = lotsDuPlat.some((l) => l.haccp === "Non conforme")
    ? "Non conforme"
    : lotsDuPlat.some((l) => l.haccp === "Surveillance")
    ? "Surveillance"
    : "Conforme";

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <QrCode className="h-7 w-7 text-primary" /> Traçabilité Plat → Lot → HACCP
        </h1>
        <p className="text-muted-foreground">Chaque plat hôtel relié à ses lots traçables et au statut sanitaire</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><ChefHat className="h-5 w-5" /> Plats du jour</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {plats.map((p) => (
              <button
                key={p.plat}
                onClick={() => setSelected(p)}
                className={`w-full text-left rounded-md border p-3 transition hover:bg-accent flex items-center justify-between ${selected?.plat === p.plat ? "border-primary bg-accent" : ""}`}
              >
                <div>
                  <div className="font-medium">{p.plat}</div>
                  <div className="text-xs text-muted-foreground">{p.service} · {p.lots.length} lot(s)</div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </button>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2"><ShieldCheck className="h-5 w-5" /> Statut HACCP</span>
              {selected && <Badge className={haccpColor(statutGlobal)}>{statutGlobal}</Badge>}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {selected ? (
              <>
                <div className="text-sm text-muted-foreground mb-3">Plat sélectionné</div>
                <div className="font-semibold mb-4">{selected.plat}</div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Lot</TableHead>
                      <TableHead>Espèce</TableHead>
                      <TableHead>Origine</TableHead>
                      <TableHead>T°C</TableHead>
                      <TableHead>HACCP</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lotsDuPlat.map((l) => (
                      <TableRow key={l.id}>
                        <TableCell className="font-mono text-xs">{l.id}</TableCell>
                        <TableCell><Fish className="inline h-3 w-3 mr-1" />{l.espece}</TableCell>
                        <TableCell><Truck className="inline h-3 w-3 mr-1" />{l.origine}</TableCell>
                        <TableCell>{l.tempC}°C</TableCell>
                        <TableCell><Badge className={haccpColor(l.haccp)}>{l.haccp}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {statutGlobal === "Non conforme" && (
                  <div className="mt-3 flex items-center gap-2 text-destructive text-sm">
                    <AlertTriangle className="h-4 w-4" /> Plat à retirer du service immédiatement
                  </div>
                )}
                <Button variant="outline" className="mt-4 w-full"><QrCode className="h-4 w-4 mr-2" /> Imprimer QR traçabilité</Button>
              </>
            ) : (
              <p className="text-muted-foreground">Sélectionnez un plat</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Tous les lots actifs</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Lot</TableHead>
                <TableHead>Espèce</TableHead>
                <TableHead>Bateau</TableHead>
                <TableHead>Capture</TableHead>
                <TableHead>T°C</TableHead>
                <TableHead>HACCP</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lots.map((l) => (
                <TableRow key={l.id}>
                  <TableCell className="font-mono text-xs">{l.id}</TableCell>
                  <TableCell>{l.espece}</TableCell>
                  <TableCell>{l.bateau}</TableCell>
                  <TableCell>{l.capture}</TableCell>
                  <TableCell>{l.tempC}°C</TableCell>
                  <TableCell><Badge className={haccpColor(l.haccp)}>{l.haccp}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
