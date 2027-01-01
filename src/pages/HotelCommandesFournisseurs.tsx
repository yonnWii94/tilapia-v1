import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Package, Plus, Thermometer, CheckCircle2, AlertTriangle, Clock, Sparkles, QrCode, Link as LinkIcon } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

interface LotRecu {
  id: string;
  tempLivraison: number;
  haccp: "Conforme" | "Surveillance" | "Non conforme";
  platsLies: string[];
}

interface Commande {
  id: string;
  fournisseur: string;
  produit: string;
  espece: string;
  quantite: number;
  creneau: string;
  tempCible: number;
  statut: "En attente" | "En transit" | "Livrée" | "Non conforme";
  lot?: LotRecu;
  notes?: string;
  source?: "Manuelle" | "Auto-IA";
}

const fournisseurs = ["Coopérative Mbour", "Pêcherie Saint-Louis", "Aquaferme Sine", "Mareyeur Joal"];

// Stock + qualité partagés (mirror simplifié de HotelPrevisionMenu)
const stockSnapshot = [
  { espece: "Thiof", stockKg: 42, qualite: 92, rupture: false, fournisseur: "Pêcherie Saint-Louis", platsLies: ["Thiof braisé sauce yassa"] },
  { espece: "Capitaine", stockKg: 12, qualite: 88, rupture: false, fournisseur: "Coopérative Mbour", platsLies: ["Capitaine façon thiéboudienne"] },
  { espece: "Mérou", stockKg: 0, qualite: 0, rupture: true, fournisseur: "Mareyeur Joal", platsLies: ["Mérou sauce vierge"] },
  { espece: "Dorade", stockKg: 8, qualite: 78, rupture: false, fournisseur: "Mareyeur Joal", platsLies: ["Dorade royale au four"] },
  { espece: "Crevettes", stockKg: 4, qualite: 84, rupture: false, fournisseur: "Aquaferme Sine", platsLies: ["Risotto crevettes safran"] },
  { espece: "Espadon", stockKg: 14, qualite: 65, rupture: false, fournisseur: "Pêcherie Saint-Louis", platsLies: ["Espadon mi-cuit sésame"] },
];

const SEUIL_RUPTURE = 15; // kg
const SEUIL_QUALITE = 75;

const schema = z.object({
  fournisseur: z.string().min(1, "Fournisseur requis"),
  produit: z.string().trim().min(2, "Produit requis").max(80),
  espece: z.string().min(1, "Espèce requise"),
  quantite: z.coerce.number().positive("Quantité > 0").max(10000),
  creneau: z.string().min(1, "Créneau requis"),
  tempCible: z.coerce.number().min(-30).max(20),
  notes: z.string().max(300).optional(),
});

const initial: Commande[] = [
  {
    id: "CMD-001", fournisseur: "Coopérative Mbour", produit: "Thiof entier", espece: "Thiof",
    quantite: 25, creneau: "2026-04-22 06:00", tempCible: 2, statut: "Livrée", source: "Manuelle",
    lot: { id: "LOT-2401", tempLivraison: 2.4, haccp: "Conforme", platsLies: ["Thiof braisé sauce yassa"] },
  },
  {
    id: "CMD-002", fournisseur: "Aquaferme Sine", produit: "Crevettes vivantes", espece: "Crevettes",
    quantite: 15, creneau: "2026-04-22 07:30", tempCible: 4, statut: "En transit", source: "Manuelle",
  },
];

const statutColor = (s: Commande["statut"]) =>
  s === "Livrée" ? "bg-primary" : s === "En transit" ? "bg-sky-500" : s === "Non conforme" ? "bg-destructive" : "bg-amber-500";
const statutIcon = (s: Commande["statut"]) => (s === "Livrée" ? CheckCircle2 : s === "Non conforme" ? AlertTriangle : Clock);
const haccpColor = (h: LotRecu["haccp"]) =>
  h === "Conforme" ? "bg-primary" : h === "Surveillance" ? "bg-amber-500" : "bg-destructive";

function bestCreneau() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(6, 0, 0, 0);
  return d.toISOString().slice(0, 16);
}

export default function HotelCommandesFournisseurs() {
  const [commandes, setCommandes] = useState<Commande[]>(initial);
  const [form, setForm] = useState({ fournisseur: "", produit: "", espece: "", quantite: "", creneau: "", tempCible: "2", notes: "" });

  // Propositions IA basées sur ruptures / qualité faible
  const propositions = useMemo(() => {
    return stockSnapshot
      .filter((s) => s.rupture || s.stockKg < SEUIL_RUPTURE || s.qualite < SEUIL_QUALITE)
      .map((s) => {
        const raison = s.rupture
          ? "Rupture totale"
          : s.stockKg < SEUIL_RUPTURE
            ? `Stock bas (${s.stockKg} kg)`
            : `Qualité IA ${s.qualite}% < ${SEUIL_QUALITE}%`;
        const quantiteSugg = s.rupture ? 30 : Math.max(10, SEUIL_RUPTURE * 2 - s.stockKg);
        const urgence: "Haute" | "Moyenne" = s.rupture || s.qualite < SEUIL_QUALITE ? "Haute" : "Moyenne";
        return {
          espece: s.espece,
          fournisseur: s.fournisseur,
          quantite: quantiteSugg,
          creneau: bestCreneau(),
          tempCible: s.espece === "Crevettes" ? 4 : 2,
          platsLies: s.platsLies,
          raison,
          urgence,
        };
      });
  }, []);

  const accepterProposition = (p: typeof propositions[number]) => {
    const nouvelle: Commande = {
      id: `CMD-${String(commandes.length + 1).padStart(3, "0")}`,
      fournisseur: p.fournisseur,
      produit: `${p.espece} (auto)`,
      espece: p.espece,
      quantite: p.quantite,
      creneau: p.creneau,
      tempCible: p.tempCible,
      statut: "En attente",
      source: "Auto-IA",
    };
    setCommandes((c) => [nouvelle, ...c]);
    toast.success(`Commande IA créée : ${p.espece} (${p.quantite} kg)`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = schema.safeParse(form);
    if (!result.success) {
      toast.error(result.error.issues[0].message);
      return;
    }
    const d = result.data;
    const nouvelle: Commande = {
      id: `CMD-${String(commandes.length + 1).padStart(3, "0")}`,
      fournisseur: d.fournisseur,
      produit: d.produit,
      espece: d.espece,
      quantite: d.quantite,
      creneau: d.creneau,
      tempCible: d.tempCible,
      notes: d.notes,
      statut: "En attente",
      source: "Manuelle",
    };
    setCommandes([nouvelle, ...commandes]);
    setForm({ fournisseur: "", produit: "", espece: "", quantite: "", creneau: "", tempCible: "2", notes: "" });
    toast.success("Commande créée");
  };

  const simulerLivraison = (id: string) => {
    setCommandes((cs) =>
      cs.map((c) => {
        if (c.id !== id) return c;
        const temp = +(c.tempCible + (Math.random() * 4 - 1)).toFixed(1);
        const ecart = Math.abs(temp - c.tempCible);
        const haccp: LotRecu["haccp"] = ecart <= 1 ? "Conforme" : ecart <= 2.5 ? "Surveillance" : "Non conforme";
        const conforme = haccp !== "Non conforme";
        const platsLies = stockSnapshot.find((s) => s.espece === c.espece)?.platsLies ?? [];
        const lot: LotRecu = {
          id: `LOT-${Math.floor(2400 + Math.random() * 500)}`,
          tempLivraison: temp,
          haccp,
          platsLies,
        };
        toast[conforme ? "success" : "error"](`${id} → ${lot.id} : ${haccp} (${temp}°C)`);
        return { ...c, lot, statut: conforme ? "Livrée" : "Non conforme" };
      })
    );
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Package className="h-7 w-7 text-primary" /> Commandes Fournisseurs
        </h1>
        <p className="text-muted-foreground">Création, propositions IA, liaison lots ↔ plats HACCP</p>
      </div>

      <Card className="border-primary/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" /> Propositions automatiques (IA)
            <Badge variant="outline">{propositions.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {propositions.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucune rupture ni alerte qualité détectée.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Espèce</TableHead>
                  <TableHead>Raison</TableHead>
                  <TableHead>Qté sugg.</TableHead>
                  <TableHead>Créneau optimal</TableHead>
                  <TableHead>Fournisseur</TableHead>
                  <TableHead>Urgence</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {propositions.map((p) => (
                  <TableRow key={p.espece}>
                    <TableCell className="font-medium">{p.espece}</TableCell>
                    <TableCell className="text-xs">{p.raison}</TableCell>
                    <TableCell>{p.quantite} kg</TableCell>
                    <TableCell className="text-xs">{p.creneau.replace("T", " ")}</TableCell>
                    <TableCell className="text-xs">{p.fournisseur}</TableCell>
                    <TableCell>
                      <Badge className={p.urgence === "Haute" ? "bg-destructive" : "bg-amber-500"}>{p.urgence}</Badge>
                    </TableCell>
                    <TableCell>
                      <Button size="sm" onClick={() => accepterProposition(p)}>Commander</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader><CardTitle className="flex items-center gap-2"><Plus className="h-5 w-5" /> Nouvelle commande</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <Label>Fournisseur</Label>
                <Select value={form.fournisseur} onValueChange={(v) => setForm({ ...form, fournisseur: v })}>
                  <SelectTrigger><SelectValue placeholder="Choisir..." /></SelectTrigger>
                  <SelectContent>{fournisseurs.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Produit</Label>
                <Input value={form.produit} onChange={(e) => setForm({ ...form, produit: e.target.value })} placeholder="Ex: Thiof entier" maxLength={80} />
              </div>
              <div>
                <Label>Espèce</Label>
                <Select value={form.espece} onValueChange={(v) => setForm({ ...form, espece: v })}>
                  <SelectTrigger><SelectValue placeholder="Choisir..." /></SelectTrigger>
                  <SelectContent>{stockSnapshot.map((s) => <SelectItem key={s.espece} value={s.espece}>{s.espece}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label>Quantité (kg)</Label>
                  <Input type="number" value={form.quantite} onChange={(e) => setForm({ ...form, quantite: e.target.value })} min={1} />
                </div>
                <div>
                  <Label>T° cible (°C)</Label>
                  <Input type="number" value={form.tempCible} onChange={(e) => setForm({ ...form, tempCible: e.target.value })} step={0.5} />
                </div>
              </div>
              <div>
                <Label>Créneau de livraison</Label>
                <Input type="datetime-local" value={form.creneau} onChange={(e) => setForm({ ...form, creneau: e.target.value })} />
              </div>
              <div>
                <Label>Notes</Label>
                <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} maxLength={300} rows={2} />
              </div>
              <Button type="submit" className="w-full">Créer la commande</Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Suivi commandes ↔ lots ↔ HACCP</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Produit</TableHead>
                  <TableHead>Qté</TableHead>
                  <TableHead>T° cible / livr.</TableHead>
                  <TableHead>Lot reçu</TableHead>
                  <TableHead>HACCP / Plats</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {commandes.map((c) => {
                  const Icon = statutIcon(c.statut);
                  return (
                    <TableRow key={c.id}>
                      <TableCell className="font-mono text-xs">
                        {c.id}
                        {c.source === "Auto-IA" && <Badge variant="outline" className="ml-1 text-[9px]">IA</Badge>}
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{c.produit}</div>
                        <div className="text-xs text-muted-foreground">{c.fournisseur}</div>
                      </TableCell>
                      <TableCell>{c.quantite} kg</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-xs">
                          <Thermometer className="h-3 w-3" />
                          {c.tempCible}° / {c.lot ? `${c.lot.tempLivraison}°` : "—"}
                        </div>
                      </TableCell>
                      <TableCell>
                        {c.lot ? (
                          <span className="font-mono text-xs flex items-center gap-1">
                            <QrCode className="h-3 w-3" /> {c.lot.id}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {c.lot ? (
                          <div className="space-y-1">
                            <Badge className={haccpColor(c.lot.haccp)}>{c.lot.haccp}</Badge>
                            {c.lot.platsLies.length > 0 && (
                              <div className="text-[10px] text-muted-foreground flex items-center gap-1">
                                <LinkIcon className="h-2.5 w-2.5" />
                                <Link to="/hotel-tracabilite-haccp" className="hover:underline truncate max-w-[140px]">
                                  {c.lot.platsLies[0]}
                                </Link>
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">En attente lot</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge className={statutColor(c.statut)}><Icon className="h-3 w-3 mr-1" />{c.statut}</Badge>
                      </TableCell>
                      <TableCell>
                        {!c.lot && (
                          <Button size="sm" variant="outline" onClick={() => simulerLivraison(c.id)}>Réception</Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
