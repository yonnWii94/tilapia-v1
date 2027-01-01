import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollText, UserPlus, CheckCircle, XCircle, Search, Clock, Shield } from "lucide-react";
import { toast } from "sonner";
import { useNotifications } from "@/contexts/NotificationsContext";

interface Temoignage { id: string; auteur: string; texte: string; status: "en_attente" | "approuve" | "rejete"; createdAt: string; }
interface Candidature { id: string; nom: string; poste: string; email: string; status: "recu" | "entretien" | "retenu" | "rejete"; createdAt: string; history: { status: string; at: string }[]; }

const seedTemo: Temoignage[] = [
  { id: "t1", auteur: "Mamadou Sarr", texte: "Technique de séchage traditionnelle des sardinelles à Joal.", status: "en_attente", createdAt: new Date().toISOString() },
  { id: "t2", auteur: "Aïssatou Ndiaye", texte: "Construction artisanale des pirogues à Saint-Louis.", status: "en_attente", createdAt: new Date().toISOString() },
];
const seedCand: Candidature[] = [
  { id: "c1", nom: "Ibrahima Fall", poste: "Mécanicien marin", email: "i.fall@mail.sn", status: "recu", createdAt: new Date().toISOString(), history: [] },
  { id: "c2", nom: "Fatou Diop", poste: "Transformatrice HACCP", email: "f.diop@mail.sn", status: "entretien", createdAt: new Date().toISOString(), history: [] },
];

export default function AdminModeration() {
  const { push } = useNotifications();
  const [temos, setTemos] = useState<Temoignage[]>(() => {
    try { return JSON.parse(localStorage.getItem("admin_temoignages") || "null") || seedTemo; } catch { return seedTemo; }
  });
  const [cands, setCands] = useState<Candidature[]>(() => {
    try { return JSON.parse(localStorage.getItem("admin_candidatures") || "null") || seedCand; } catch { return seedCand; }
  });
  const [q, setQ] = useState("");

  useEffect(() => { localStorage.setItem("admin_temoignages", JSON.stringify(temos)); }, [temos]);
  useEffect(() => { localStorage.setItem("admin_candidatures", JSON.stringify(cands)); }, [cands]);

  const updateTemo = (id: string, status: Temoignage["status"]) => {
    setTemos((p) => p.map((t) => t.id === id ? { ...t, status } : t));
    push({ kind: "heritage", title: "Témoignage modéré", message: `Statut: ${status}`, link: "/heritage-transmission" });
    toast.success(`Témoignage ${status}`);
  };
  const updateCand = (id: string, status: Candidature["status"]) => {
    setCands((p) => p.map((c) => c.id === id ? { ...c, status, history: [...c.history, { status, at: new Date().toISOString() }] } : c));
    const c = cands.find(x => x.id === id);
    push({ kind: "rh", title: `Candidature: ${c?.nom}`, message: `Nouveau statut: ${status}`, link: "/recrutement-rh" });
    toast.success("Candidat notifié (in-app + e-mail simulé)");
  };

  const fT = temos.filter(t => t.auteur.toLowerCase().includes(q.toLowerCase()) || t.texte.toLowerCase().includes(q.toLowerCase()));
  const fC = cands.filter(c => c.nom.toLowerCase().includes(q.toLowerCase()) || c.poste.toLowerCase().includes(q.toLowerCase()));

  const statusColor: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    en_attente: "secondary", approuve: "default", rejete: "destructive",
    recu: "secondary", entretien: "outline", retenu: "default",
  };

  return (
    <div className="p-4 md:p-6 space-y-6 bg-white min-h-screen">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><Shield className="h-6 w-6 text-primary" /> Modération & Candidatures</h1>
        <p className="text-sm text-muted-foreground">Espace admin centralisé</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Témoignages en attente</p><p className="text-2xl font-bold">{temos.filter(t=>t.status==="en_attente").length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Candidatures actives</p><p className="text-2xl font-bold">{cands.filter(c=>c.status!=="rejete").length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">En entretien</p><p className="text-2xl font-bold">{cands.filter(c=>c.status==="entretien").length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Retenus</p><p className="text-2xl font-bold">{cands.filter(c=>c.status==="retenu").length}</p></CardContent></Card>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Rechercher…" className="pl-9" value={q} onChange={e=>setQ(e.target.value)} />
      </div>

      <Tabs defaultValue="temo">
        <TabsList>
          <TabsTrigger value="temo"><ScrollText className="h-3 w-3 mr-1" /> Héritage</TabsTrigger>
          <TabsTrigger value="rh"><UserPlus className="h-3 w-3 mr-1" /> Candidatures RH</TabsTrigger>
        </TabsList>

        <TabsContent value="temo" className="space-y-3">
          {fT.map(t => (
            <Card key={t.id}>
              <CardContent className="p-4 flex flex-col md:flex-row md:items-center gap-3">
                <div className="flex-1">
                  <p className="font-semibold text-sm">{t.auteur}</p>
                  <p className="text-xs text-muted-foreground">{t.texte}</p>
                  <Badge variant={statusColor[t.status]} className="mt-1 text-[10px]">{t.status}</Badge>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={()=>updateTemo(t.id,"approuve")}><CheckCircle className="h-3 w-3 mr-1" />Approuver</Button>
                  <Button size="sm" variant="destructive" onClick={()=>updateTemo(t.id,"rejete")}><XCircle className="h-3 w-3 mr-1" />Rejeter</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="rh" className="space-y-3">
          {fC.map(c => (
            <Card key={c.id}>
              <CardContent className="p-4">
                <div className="flex flex-col md:flex-row md:items-center gap-3">
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{c.nom} · <span className="text-muted-foreground">{c.poste}</span></p>
                    <p className="text-xs text-muted-foreground">{c.email}</p>
                    <Badge variant={statusColor[c.status]} className="mt-1 text-[10px]">{c.status}</Badge>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <Button size="sm" variant="outline" onClick={()=>updateCand(c.id,"entretien")}>Entretien</Button>
                    <Button size="sm" onClick={()=>updateCand(c.id,"retenu")}>Retenir</Button>
                    <Button size="sm" variant="destructive" onClick={()=>updateCand(c.id,"rejete")}>Rejeter</Button>
                  </div>
                </div>
                {c.history.length > 0 && (
                  <div className="mt-3 border-t pt-2">
                    <p className="text-[10px] font-semibold text-muted-foreground mb-1 flex items-center gap-1"><Clock className="h-3 w-3" /> Historique</p>
                    <div className="space-y-1">
                      {c.history.map((h, i) => (
                        <p key={i} className="text-[10px] text-muted-foreground">{new Date(h.at).toLocaleString("fr-FR")} → {h.status}</p>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
