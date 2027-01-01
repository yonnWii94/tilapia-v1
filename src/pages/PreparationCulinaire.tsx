import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChefHat, Clock, Flame, Search, Upload, Fish } from "lucide-react";
import { toast } from "sonner";

interface Recipe { name: string; type: "grillé" | "yassa" | "bouillon" | "fumé" | "séché" | "sushi"; time: number; difficulty: "facile" | "moyen" | "difficile"; steps: string[]; }
interface Species { id: string; name: string; local: string; emoji: string; season: string; recipes: Recipe[]; }

const SPECIES: Species[] = [
  { id: "thiof", name: "Mérou (Thiof)", local: "Thiof", emoji: "🐟", season: "Oct–Mai", recipes: [
    { name: "Thiof Yassa", type: "yassa", time: 60, difficulty: "moyen", steps: ["Faire mariner le thiof avec citron, oignons, moutarde 2h", "Faire revenir les oignons 30 min", "Griller le poisson 15 min", "Napper et servir avec riz basmati"] },
    { name: "Thiof Grillé Braise", type: "grillé", time: 30, difficulty: "facile", steps: ["Éviscérer et écailler", "Assaisonner sel, poivre, ail", "Griller 8 min de chaque côté", "Servir avec sauce moyo (tomate crue, oignon, citron)"] },
    { name: "Thieboudienne au Thiof", type: "bouillon", time: 120, difficulty: "difficile", steps: ["Farcir le thiof avec rof (persil, ail)", "Cuire dans sauce tomate", "Ajouter chou, aubergine, manioc", "Cuire le riz cassé dans le bouillon"] },
  ]},
  { id: "yaboy", name: "Sardine (Yaboy)", local: "Yaboy", emoji: "🐠", season: "Toute année", recipes: [
    { name: "Yaboy fumé traditionnel", type: "fumé", time: 240, difficulty: "moyen", steps: ["Saler 12h", "Fumer au bois de manguier 4h", "Sécher au soleil 2 jours"] },
    { name: "Yaboy grillé au piment", type: "grillé", time: 20, difficulty: "facile", steps: ["Vider, saler", "Enduire d'huile pimentée", "Griller 5 min chaque face"] },
  ]},
  { id: "capitaine", name: "Capitaine", local: "Ndiaga", emoji: "🎣", season: "Nov–Avr", recipes: [
    { name: "Capitaine à la St-Louisienne", type: "bouillon", time: 90, difficulty: "moyen", steps: ["Faire revenir oignons et tomates", "Ajouter capitaine en tronçons", "Mijoter 30 min avec pommes de terre"] },
  ]},
  { id: "carpe-rouge", name: "Carpe rouge", local: "Sompatt", emoji: "🐡", season: "Jun–Sept", recipes: [
    { name: "Sompatt braisé", type: "grillé", time: 25, difficulty: "facile", steps: ["Ouvrir en portefeuille", "Farcir avec rof et piment", "Braiser 12 min"] },
  ]},
  { id: "thon", name: "Thon", local: "Kiri kiri", emoji: "🐟", season: "Jun–Oct", recipes: [
    { name: "Sashimi de thon frais", type: "sushi", time: 15, difficulty: "difficile", steps: ["Vérifier la fraîcheur (chair rouge vif)", "Découper en tranches de 5mm", "Servir avec soja et wasabi"] },
    { name: "Thon séché (Guedj)", type: "séché", time: 4320, difficulty: "facile", steps: ["Découper en filets", "Saler abondamment", "Sécher 3 jours au soleil"] },
  ]},
  { id: "sole", name: "Sole", local: "Sole", emoji: "🐠", season: "Toute année", recipes: [
    { name: "Sole meunière", type: "grillé", time: 15, difficulty: "facile", steps: ["Fariner la sole", "Cuire au beurre 4 min/face", "Arroser de jus de citron"] },
  ]},
];

const TYPES = ["tous", "grillé", "yassa", "bouillon", "fumé", "séché", "sushi"] as const;

export default function PreparationCulinaire() {
  const [q, setQ] = useState("");
  const [type, setType] = useState<typeof TYPES[number]>("tous");
  const [photo, setPhoto] = useState<string | null>(null);
  const [selected, setSelected] = useState<Species | null>(null);

  const filtered = useMemo(() => {
    return SPECIES.map((s) => ({ ...s, recipes: s.recipes.filter((r) => type === "tous" || r.type === type) }))
      .filter((s) => s.recipes.length > 0 && (!q || s.name.toLowerCase().includes(q.toLowerCase()) || s.local.toLowerCase().includes(q.toLowerCase())));
  }, [q, type]);

  const onUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    if (f.size > 5 * 1024 * 1024) { toast.error("Image > 5 Mo"); return; }
    const rd = new FileReader();
    rd.onload = () => {
      setPhoto(rd.result as string);
      toast.success("Photo chargée. Suggestion : nos experts identifieront l'espèce sous 24h.");
    };
    rd.readAsDataURL(f);
  };

  return (
    <div className="p-4 md:p-6 space-y-6 bg-white min-h-screen">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><ChefHat className="h-6 w-6 text-primary" />Préparation culinaire par espèce</h1>
        <p className="text-sm text-muted-foreground">Recettes traditionnelles sénégalaises et techniques pour chaque poisson.</p>
      </div>

      <Card>
        <CardContent className="p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher : thiof, yaboy, capitaine..." className="pl-9" />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {TYPES.map((t) => (
              <Button key={t} size="sm" variant={type === t ? "default" : "outline"} onClick={() => setType(t)} className="capitalize">{t}</Button>
            ))}
          </div>
          <Button variant="outline" asChild>
            <label className="cursor-pointer"><Upload className="h-4 w-4 mr-1" /> Photo poisson<input type="file" accept="image/*" hidden onChange={onUpload} /></label>
          </Button>
        </CardContent>
      </Card>

      {photo && (
        <Card><CardContent className="p-4 flex items-center gap-3">
          <img src={photo} alt="uploaded" className="h-20 w-20 object-cover rounded" />
          <div><p className="font-medium text-sm">Photo reçue</p><p className="text-xs text-muted-foreground">Identification en cours par nos experts halieutiques.</p></div>
        </CardContent></Card>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((s) => (
          <Card key={s.id} className="hover:shadow-lg transition cursor-pointer" onClick={() => setSelected(s as Species)}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <span className="text-4xl">{s.emoji}</span>
                <Badge variant="outline"><Fish className="h-3 w-3 mr-1" />{s.season}</Badge>
              </div>
              <CardTitle className="text-base">{s.name}</CardTitle>
              <p className="text-xs text-muted-foreground">Nom local : {s.local}</p>
            </CardHeader>
            <CardContent className="pt-0 space-y-2">
              {s.recipes.map((r) => (
                <div key={r.name} className="border rounded p-2">
                  <p className="font-medium text-sm">{r.name}</p>
                  <div className="flex gap-2 text-xs text-muted-foreground mt-1">
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{r.time} min</span>
                    <span className="flex items-center gap-1"><Flame className="h-3 w-3" />{r.difficulty}</span>
                    <Badge variant="secondary" className="text-[10px]">{r.type}</Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <Card className="max-w-2xl w-full max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="flex items-center gap-2 text-xl">{selected.emoji} {selected.name}</CardTitle>
                  <p className="text-xs text-muted-foreground">Saison : {selected.season}</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setSelected(null)}>✕</Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {selected.recipes.map((r) => (
                <div key={r.name} className="border rounded-lg p-3">
                  <div className="flex justify-between items-center mb-2">
                    <p className="font-bold">{r.name}</p>
                    <Badge>{r.type}</Badge>
                  </div>
                  <ol className="text-sm space-y-1 list-decimal list-inside text-muted-foreground">
                    {r.steps.map((st, i) => <li key={i}>{st}</li>)}
                  </ol>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
