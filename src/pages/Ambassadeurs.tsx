import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Radio, MapPin, Phone, Star, Search, Trophy, UserPlus } from "lucide-react";
import { regionsSenegal } from "@/data/regions-senegal";
import { toast } from "sonner";
import { useAuditLog } from "@/contexts/AuditLogContext";

interface Ambassadeur { id: string; nom: string; region: string; ville: string; specialite: string; filleuls: number; note: number; tel: string; xp: number; rang: "Bronze" | "Argent" | "Or" | "Platine"; }

const seed: Ambassadeur[] = [
  { id: "a1", nom: "Aminata Sow", region: "Dakar", ville: "Dakar", specialite: "Coopératives & vendeurs", filleuls: 124, note: 4.9, tel: "+221 77 111 11 11", xp: 1800, rang: "Platine" },
  { id: "a2", nom: "Cheikh Ndoye", region: "Thiès", ville: "Mbour", specialite: "Pêcheurs artisanaux", filleuls: 87, note: 4.7, tel: "+221 77 222 22 22", xp: 950, rang: "Or" },
  { id: "a3", nom: "Fatou Diallo", region: "Saint-Louis", ville: "Saint-Louis", specialite: "Transformatrices", filleuls: 62, note: 4.8, tel: "+221 77 333 33 33", xp: 720, rang: "Or" },
  { id: "a4", nom: "Ibrahima Faye", region: "Thiès", ville: "Joal-Fadiouth", specialite: "Quai & mareyage", filleuls: 41, note: 4.6, tel: "+221 77 444 44 44", xp: 410, rang: "Argent" },
  { id: "a5", nom: "Mariama Coly", region: "Ziguinchor", ville: "Ziguinchor", specialite: "Aquaculture", filleuls: 38, note: 4.5, tel: "+221 77 555 55 55", xp: 380, rang: "Argent" },
  { id: "a6", nom: "Pape Sagna", region: "Thiès", ville: "Kayar", specialite: "Sécurité & sauvetage", filleuls: 19, note: 4.4, tel: "+221 77 666 66 66", xp: 160, rang: "Bronze" },
];

const rangColor = { Bronze: "bg-amber-100 text-amber-800", Argent: "bg-slate-200 text-slate-800", Or: "bg-yellow-100 text-yellow-800", Platine: "bg-violet-100 text-violet-800" };

export default function Ambassadeurs() {
  const [q, setQ] = useState("");
  const [reg, setReg] = useState<string>("all");
  const { log } = useAuditLog();

  const filtered = useMemo(() => seed.filter(a => {
    const m1 = !q || a.nom.toLowerCase().includes(q.toLowerCase()) || a.specialite.toLowerCase().includes(q.toLowerCase());
    const m2 = reg === "all" || a.region === reg;
    return m1 && m2;
  }), [q, reg]);

  const regions = Array.from(new Set(seed.map(a => a.region)));
  const totalFilleuls = seed.reduce((s, a) => s + a.filleuls, 0);

  return (
    <div className="p-4 md:p-6 space-y-6 bg-white min-h-screen">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Radio className="h-6 w-6 text-primary" />Réseau d'ambassadeurs</h1>
          <p className="text-sm text-muted-foreground">Représentants Halieutique dans chaque région du Sénégal</p>
        </div>
        <Button onClick={() => { log({ actor: "user", domain: "ambassadeur", action: "candidature_envoyee" }); toast.success("Candidature envoyée — vous serez recontacté"); }}>
          <UserPlus className="h-3 w-3 mr-1" />Devenir ambassadeur
        </Button>
      </div>

      <div className="grid md:grid-cols-4 gap-3">
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Ambassadeurs</p><p className="text-2xl font-bold">{seed.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Régions couvertes</p><p className="text-2xl font-bold">{regions.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Filleuls totaux</p><p className="text-2xl font-bold text-primary">{totalFilleuls}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Note moyenne</p><p className="text-2xl font-bold flex items-center gap-1"><Star className="h-5 w-5 fill-amber-500 text-amber-500" />{(seed.reduce((s, a) => s + a.note, 0) / seed.length).toFixed(1)}</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2"><Trophy className="h-4 w-4" />Classement</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="h-3 w-3 absolute left-2 top-2.5 text-muted-foreground" />
              <Input className="pl-7" placeholder="Nom ou spécialité..." value={q} onChange={e => setQ(e.target.value)} />
            </div>
            <Button variant={reg === "all" ? "default" : "outline"} size="sm" onClick={() => setReg("all")}>Toutes régions</Button>
            {regions.map(r => (
              <Button key={r} variant={reg === r ? "default" : "outline"} size="sm" onClick={() => setReg(r)}>{r}</Button>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-3">
            {filtered.map((a, idx) => (
              <Card key={a.id}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="relative">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback className="bg-primary/10 text-primary font-semibold">{a.nom.split(" ").map(n => n[0]).join("")}</AvatarFallback>
                      </Avatar>
                      <span className="absolute -top-1 -left-1 bg-primary text-primary-foreground text-[10px] rounded-full w-5 h-5 flex items-center justify-center font-bold">{idx + 1}</span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold">{a.nom}</p>
                        <Badge className={`${rangColor[a.rang]} border-0`}>{a.rang}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" />{a.ville}, {a.region}</p>
                      <p className="text-xs mt-1">{a.specialite}</p>
                      <div className="grid grid-cols-3 gap-2 mt-2 text-xs">
                        <div><span className="font-semibold text-primary">{a.filleuls}</span> filleuls</div>
                        <div className="flex items-center gap-1"><Star className="h-3 w-3 fill-amber-500 text-amber-500" />{a.note}</div>
                        <div>{a.xp} XP</div>
                      </div>
                      <Progress value={Math.min(100, (a.xp / 2000) * 100)} className="h-1 mt-2" />
                      <Button variant="outline" size="sm" className="w-full mt-2 h-7 text-xs"><Phone className="h-3 w-3 mr-1" />{a.tel}</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
