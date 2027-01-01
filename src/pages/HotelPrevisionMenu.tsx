import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sparkles, Snowflake, AlertTriangle, CheckCircle2, RefreshCw, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";

interface StockItem {
  espece: string;
  stockKg: number;
  qualite: number;
  rupture: boolean;
  froid: "OK" | "ALERTE";
  prixKg: number;
}

const stockInitial: StockItem[] = [
  { espece: "Thiof", stockKg: 42, qualite: 92, rupture: false, froid: "OK", prixKg: 5200 },
  { espece: "Capitaine", stockKg: 28, qualite: 88, rupture: false, froid: "OK", prixKg: 4500 },
  { espece: "Mérou", stockKg: 0, qualite: 0, rupture: true, froid: "OK", prixKg: 6000 },
  { espece: "Dorade", stockKg: 35, qualite: 78, rupture: false, froid: "ALERTE", prixKg: 3200 },
  { espece: "Sole", stockKg: 18, qualite: 95, rupture: false, froid: "OK", prixKg: 4800 },
  { espece: "Crevettes", stockKg: 22, qualite: 84, rupture: false, froid: "OK", prixKg: 7000 },
  { espece: "Langouste", stockKg: 9, qualite: 90, rupture: false, froid: "OK", prixKg: 12000 },
  { espece: "Espadon", stockKg: 14, qualite: 70, rupture: false, froid: "ALERTE", prixKg: 4000 },
];

const platsParEspece: Record<string, string[]> = {
  Thiof: ["Thiof braisé sauce yassa", "Filet de thiof grillé"],
  Capitaine: ["Capitaine façon thiéboudienne", "Capitaine en croûte de sel"],
  Dorade: ["Dorade royale au four", "Tartare de dorade citron vert"],
  Sole: ["Sole meunière revisitée", "Sole vapeur gingembre"],
  Crevettes: ["Crevettes pil-pil", "Risotto crevettes safran"],
  Langouste: ["Langouste thermidor", "Carpaccio de langouste"],
  Espadon: ["Espadon mi-cuit sésame", "Brochettes d'espadon mariné"],
  Mérou: ["Mérou sauce vierge", "Mérou rôti aux herbes"],
};

const repas = ["Déjeuner", "Dîner"];
const PORTION_KG = 0.25;

export default function HotelPrevisionMenu() {
  const [seed, setSeed] = useState(0);
  const stock = stockInitial;

  const [budget, setBudget] = useState(2500);
  const [tolRupture, setTolRupture] = useState([10]);
  const [especesActives, setEspecesActives] = useState<string[]>(stock.map((s) => s.espece));

  const toggleEspece = (e: string) =>
    setEspecesActives((prev) => (prev.includes(e) ? prev.filter((x) => x !== e) : [...prev, e]));

  const planning = useMemo(() => {
    const tauxRupture = stock.filter((s) => s.rupture).length / stock.length * 100;
    const seuilQualite = tauxRupture > tolRupture[0] ? 60 : 75;

    const dispo = stock.filter(
      (s) =>
        !s.rupture &&
        s.froid === "OK" &&
        s.qualite >= seuilQualite &&
        especesActives.includes(s.espece) &&
        s.prixKg * PORTION_KG <= budget,
    );

    const fallback = dispo.length ? dispo : stock.filter((s) => !s.rupture);
    const jours: { jour: number; date: string; coutTotal: number; menus: { repas: string; plat: string; espece: string; score: number; cout: number }[] }[] = [];
    const today = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      let coutTotal = 0;
      const menus = repas.map((r, idx) => {
        const candidat = fallback[(i + idx + seed) % fallback.length] ?? stock[0];
        const plats = platsParEspece[candidat.espece] ?? ["Plat du chef"];
        const cout = Math.round(candidat.prixKg * PORTION_KG);
        coutTotal += cout;
        return { repas: r, plat: plats[(i + idx) % plats.length], espece: candidat.espece, score: candidat.qualite, cout };
      });
      jours.push({
        jour: i + 1,
        date: d.toLocaleDateString("fr-FR", { weekday: "short", day: "2-digit", month: "2-digit" }),
        coutTotal,
        menus,
      });
    }
    return jours;
  }, [seed, budget, tolRupture, especesActives, stock]);

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Sparkles className="h-7 w-7 text-primary" /> Prévision Menus 14 jours
          </h1>
          <p className="text-muted-foreground">Génération selon contraintes : budget, rupture tolérée, espèces sélectionnées</p>
        </div>
        <Button onClick={() => { setSeed((s) => s + 1); toast.success("Nouveau planning généré"); }}>
          <RefreshCw className="h-4 w-4 mr-2" /> Régénérer
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><SlidersHorizontal className="h-5 w-5" /> Contraintes de génération</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-3">
          <div className="space-y-2">
            <Label>Budget max / portion (FCFA)</Label>
            <Input type="number" value={budget} min={500} step={100} onChange={(e) => setBudget(Number(e.target.value) || 0)} />
            <p className="text-xs text-muted-foreground">Portion estimée : {PORTION_KG} kg</p>
          </div>
          <div className="space-y-2">
            <Label>% rupture toléré : <span className="text-primary">{tolRupture[0]}%</span></Label>
            <Slider value={tolRupture} onValueChange={setTolRupture} max={50} step={5} />
            <p className="text-xs text-muted-foreground">Au-delà, le seuil qualité s'abaisse pour élargir le choix</p>
          </div>
          <div className="space-y-2">
            <Label>Espèces autorisées</Label>
            <div className="grid grid-cols-2 gap-1 max-h-32 overflow-auto">
              {stock.map((s) => (
                <label key={s.espece} className="flex items-center gap-2 text-sm cursor-pointer">
                  <Checkbox checked={especesActives.includes(s.espece)} onCheckedChange={() => toggleEspece(s.espece)} />
                  {s.espece}
                </label>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Snowflake className="h-5 w-5" /> État du stock froid</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Espèce</TableHead>
                <TableHead>Stock (kg)</TableHead>
                <TableHead>Prix/kg</TableHead>
                <TableHead>Qualité IA</TableHead>
                <TableHead>Froid</TableHead>
                <TableHead>Statut</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stock.map((s) => (
                <TableRow key={s.espece}>
                  <TableCell className="font-medium">{s.espece}</TableCell>
                  <TableCell>{s.stockKg}</TableCell>
                  <TableCell>{s.prixKg.toLocaleString()} F</TableCell>
                  <TableCell>{s.qualite}%</TableCell>
                  <TableCell><Badge variant={s.froid === "OK" ? "secondary" : "destructive"}>{s.froid}</Badge></TableCell>
                  <TableCell>
                    {s.rupture ? (
                      <Badge variant="destructive"><AlertTriangle className="h-3 w-3 mr-1" /> Rupture</Badge>
                    ) : (
                      <Badge className="bg-primary"><CheckCircle2 className="h-3 w-3 mr-1" /> Disponible</Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {planning.map((j) => (
          <Card key={j.jour} className="border-primary/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center justify-between">
                <span>J{j.jour} · {j.date}</span>
                <Badge variant="outline">{j.coutTotal.toLocaleString()} F</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {j.menus.map((m) => (
                <div key={m.repas} className="rounded-md border p-2">
                  <div className="text-xs text-muted-foreground">{m.repas}</div>
                  <div className="font-medium text-sm">{m.plat}</div>
                  <div className="flex items-center justify-between mt-1">
                    <Badge variant="secondary" className="text-[10px]">{m.espece}</Badge>
                    <span className="text-xs text-primary">Q {m.score}% · {m.cout} F</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
