import { useEffect, useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "@/hooks/use-toast";
import { Briefcase, Plus, Search, MapPin, Award, Star, UserPlus, Filter, Trash2, Pencil, CheckCircle2, Users, Send } from "lucide-react";

type AppStatus = "recu" | "entretien" | "retenu" | "rejete";

interface JobOffer {
  id: string;
  title: string;
  company: string;
  city: string;
  contract: "CDI" | "CDD" | "Stage" | "Mission";
  skills: string[];
  salary: string;
  description: string;
  createdAt: string;
}

interface Application {
  id: string;
  offerId: string;
  candidate: string;
  email: string;
  phone: string;
  cover: string;
  status: AppStatus;
  createdAt: string;
}

interface Talent {
  id: string;
  name: string;
  title: string;
  city: string;
  avatar: string;
  rating: number;
  experience: number; // années
  certifications: string[]; // tags certifiés
  skills: string[];
  bio: string;
}

const LS_OFFERS = "rh_offers_v1";
const LS_APPS = "rh_applications_v1";
const LS_TALENTS = "rh_talents_v1";

const SEED_OFFERS: JobOffer[] = [
  { id: "o1", title: "Mécanicien moteur hors-bord certifié", company: "AtelierMer Mbour", city: "Mbour", contract: "CDI", skills: ["Yamaha", "Suzuki", "Diagnostic"], salary: "250 000 – 350 000 FCFA", description: "Révision, réparation et diagnostic moteurs hors-bord 15-200 CV.", createdAt: new Date().toISOString() },
  { id: "o2", title: "Transformatrice HACCP – fumage", company: "Coop. Cayar", city: "Cayar", contract: "CDD", skills: ["HACCP", "Fumage", "Hygiène"], salary: "150 000 FCFA", description: "Préparation et transformation de kéthiakh sous certification HACCP.", createdAt: new Date().toISOString() },
  { id: "o3", title: "Capitaine de pirogue motorisée", company: "Armement Soumbédioune", city: "Dakar", contract: "Mission", skills: ["Navigation", "VMS", "Sécurité"], salary: "Selon capture", description: "Sorties à la senne tournante zone Cap-Vert.", createdAt: new Date().toISOString() },
];

const SEED_TALENTS: Talent[] = [
  { id: "t1", name: "Modou Ndiaye", title: "Capitaine de pêche", city: "Saint-Louis", avatar: "https://i.pravatar.cc/120?img=11", rating: 4.9, experience: 22, certifications: ["Permis Maritime A2", "Sécurité STCW", "VMS certifié"], skills: ["Navigation hauturière", "Sonar", "Gestion équipage"], bio: "22 ans d'expérience en pêche au filet dérivant et à la senne." },
  { id: "t2", name: "Astou Faye", title: "Transformatrice HACCP", city: "Joal", avatar: "https://i.pravatar.cc/120?img=45", rating: 4.8, experience: 15, certifications: ["HACCP niveau 2", "ISO 22000", "Formatrice ANCAR"], skills: ["Fumage", "Séchage", "Conditionnement"], bio: "Maîtresse transformatrice formée à Joal-Fadiouth." },
  { id: "t3", name: "Cheikh Sarr", title: "Mécanicien marine senior", city: "Mbour", avatar: "https://i.pravatar.cc/120?img=33", rating: 4.7, experience: 18, certifications: ["Yamaha Certified", "Diesel marin", "Soudure"], skills: ["Hors-bord", "Diagnostic OBD", "Hélices"], bio: "Atelier indépendant à Mbour, intervention urgente 24/7." },
  { id: "t4", name: "Fatou Mané", title: "Cheffe d'exploitation aquacole", city: "Kafountine", avatar: "https://i.pravatar.cc/120?img=47", rating: 4.9, experience: 10, certifications: ["BTS Aquaculture", "Bonnes pratiques ASC", "Biosécurité"], skills: ["Tilapia", "Crevette", "Gestion bassins"], bio: "Pilote 3 fermes aquacoles en Casamance." },
  { id: "t5", name: "Pape Sow", title: "Charpentier de pirogue", city: "Yoff", avatar: "https://i.pravatar.cc/120?img=12", rating: 5.0, experience: 30, certifications: ["Maître artisan", "Patrimoine UNESCO 2018"], skills: ["Pirogue Lébou", "Restauration", "Peinture"], bio: "Savoir-faire traditionnel Lébou transmis sur 4 générations." },
  { id: "t6", name: "Awa Diallo", title: "Logisticienne chaîne du froid", city: "Dakar", avatar: "https://i.pravatar.cc/120?img=48", rating: 4.6, experience: 7, certifications: ["TMS expert", "ADR Frigorifique", "Lean Logistics"], skills: ["Cross-docking", "IoT capteurs", "Routing"], bio: "Optimisation des tournées frigorifiques Dakar – Diamniadio." },
];

function loadLS<T>(k: string, seed: T): T {
  try { const r = localStorage.getItem(k); if (r) return JSON.parse(r); } catch {}
  return seed;
}

const STATUS_META: Record<AppStatus, { label: string; color: string }> = {
  recu: { label: "Reçu", color: "bg-slate-500" },
  entretien: { label: "En entretien", color: "bg-amber-500" },
  retenu: { label: "Retenu", color: "bg-emerald-500" },
  rejete: { label: "Rejeté", color: "bg-rose-500" },
};

export default function RecrutementRH() {
  const [offers, setOffers] = useState<JobOffer[]>(() => loadLS(LS_OFFERS, SEED_OFFERS));
  const [apps, setApps] = useState<Application[]>(() => loadLS(LS_APPS, []));
  const [talents, setTalents] = useState<Talent[]>(() => loadLS(LS_TALENTS, SEED_TALENTS));

  useEffect(() => localStorage.setItem(LS_OFFERS, JSON.stringify(offers)), [offers]);
  useEffect(() => localStorage.setItem(LS_APPS, JSON.stringify(apps)), [apps]);
  useEffect(() => localStorage.setItem(LS_TALENTS, JSON.stringify(talents)), [talents]);

  // --- Offers CRUD ---
  const [openOffer, setOpenOffer] = useState(false);
  const [editOffer, setEditOffer] = useState<JobOffer | null>(null);
  const [oForm, setOForm] = useState<Omit<JobOffer, "id" | "createdAt">>({
    title: "", company: "", city: "", contract: "CDI", skills: [], salary: "", description: "",
  });
  const [skillsRaw, setSkillsRaw] = useState("");

  const resetOForm = () => { setOForm({ title: "", company: "", city: "", contract: "CDI", skills: [], salary: "", description: "" }); setSkillsRaw(""); setEditOffer(null); };

  const submitOffer = () => {
    if (!oForm.title || !oForm.company) { toast({ title: "Champs requis", variant: "destructive" as any }); return; }
    const skills = skillsRaw.split(",").map((s) => s.trim()).filter(Boolean);
    if (editOffer) {
      setOffers((arr) => arr.map((o) => o.id === editOffer.id ? { ...editOffer, ...oForm, skills } : o));
      toast({ title: "Offre mise à jour" });
    } else {
      setOffers((arr) => [{ ...oForm, skills, id: `o${Date.now()}`, createdAt: new Date().toISOString() }, ...arr]);
      toast({ title: "Offre publiée" });
    }
    resetOForm(); setOpenOffer(false);
  };

  const startEdit = (o: JobOffer) => {
    setEditOffer(o);
    setOForm({ title: o.title, company: o.company, city: o.city, contract: o.contract, skills: o.skills, salary: o.salary, description: o.description });
    setSkillsRaw(o.skills.join(", "));
    setOpenOffer(true);
  };

  // --- Apply dialog ---
  const [applyOffer, setApplyOffer] = useState<JobOffer | null>(null);
  const [aForm, setAForm] = useState({ candidate: "", email: "", phone: "", cover: "" });
  const submitApply = () => {
    if (!applyOffer || !aForm.candidate || !aForm.email) { toast({ title: "Nom et email requis", variant: "destructive" as any }); return; }
    setApps((arr) => [{ id: `a${Date.now()}`, offerId: applyOffer.id, ...aForm, status: "recu", createdAt: new Date().toISOString() }, ...arr]);
    toast({ title: "Candidature envoyée", description: applyOffer.title });
    setApplyOffer(null); setAForm({ candidate: "", email: "", phone: "", cover: "" });
  };

  const setAppStatus = (id: string, status: AppStatus) =>
    setApps((arr) => arr.map((a) => a.id === id ? { ...a, status } : a));

  // --- Talents filters ---
  const [tq, setTq] = useState("");
  const [tCert, setTCert] = useState<string>("all");
  const [tCity, setTCity] = useState<string>("all");

  const allCerts = useMemo(() => Array.from(new Set(talents.flatMap((t) => t.certifications))).sort(), [talents]);
  const allCities = useMemo(() => Array.from(new Set(talents.map((t) => t.city))).sort(), [talents]);

  const filteredTalents = talents.filter((t) => {
    const matchQ = `${t.name} ${t.title} ${t.skills.join(" ")} ${t.certifications.join(" ")}`.toLowerCase().includes(tq.toLowerCase());
    const matchC = tCert === "all" || t.certifications.includes(tCert);
    const matchCity = tCity === "all" || t.city === tCity;
    return matchQ && matchC && matchCity;
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Hero */}
      <div className="relative h-64 overflow-hidden">
        <img src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1600&q=80" alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/90 via-indigo-900/80 to-cyan-800/60" />
        <div className="relative max-w-7xl mx-auto px-6 h-full flex items-end pb-8">
          <div className="text-white space-y-2">
            <Badge className="bg-white/20 backdrop-blur border-white/30"><Briefcase className="h-3.5 w-3.5 mr-1" /> RH halieutique</Badge>
            <h1 className="text-4xl md:text-5xl font-bold">Recrutement & Talents</h1>
            <p className="text-white/90 max-w-2xl">Publiez vos offres, suivez les candidatures et trouvez les talents certifiés du secteur.</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { l: "Offres actives", v: offers.length, i: Briefcase },
            { l: "Candidatures", v: apps.length, i: Users },
            { l: "Talents certifiés", v: talents.length, i: Award },
            { l: "Entretiens en cours", v: apps.filter(a => a.status === "entretien").length, i: CheckCircle2 },
          ].map((s) => (
            <Card key={s.l}><CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10 text-primary"><s.i className="h-5 w-5" /></div>
              <div><p className="text-2xl font-bold">{s.v}</p><p className="text-xs text-muted-foreground">{s.l}</p></div>
            </CardContent></Card>
          ))}
        </div>

        <Tabs defaultValue="offers">
          <TabsList>
            <TabsTrigger value="offers">Offres</TabsTrigger>
            <TabsTrigger value="apps">Candidatures</TabsTrigger>
            <TabsTrigger value="talents">Annuaire des talents</TabsTrigger>
          </TabsList>

          {/* OFFERS */}
          <TabsContent value="offers" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Offres publiées</h2>
              <Dialog open={openOffer} onOpenChange={(o) => { setOpenOffer(o); if (!o) resetOForm(); }}>
                <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-1" /> Nouvelle offre</Button></DialogTrigger>
                <DialogContent className="max-w-xl">
                  <DialogHeader><DialogTitle>{editOffer ? "Modifier l'offre" : "Publier une offre"}</DialogTitle></DialogHeader>
                  <div className="space-y-3">
                    <div><Label>Titre</Label><Input value={oForm.title} onChange={(e) => setOForm({ ...oForm, title: e.target.value })} /></div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><Label>Entreprise</Label><Input value={oForm.company} onChange={(e) => setOForm({ ...oForm, company: e.target.value })} /></div>
                      <div><Label>Ville</Label><Input value={oForm.city} onChange={(e) => setOForm({ ...oForm, city: e.target.value })} /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><Label>Contrat</Label>
                        <Select value={oForm.contract} onValueChange={(v: any) => setOForm({ ...oForm, contract: v })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>{["CDI", "CDD", "Stage", "Mission"].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div><Label>Rémunération</Label><Input value={oForm.salary} onChange={(e) => setOForm({ ...oForm, salary: e.target.value })} /></div>
                    </div>
                    <div><Label>Compétences (séparées par virgule)</Label><Input value={skillsRaw} onChange={(e) => setSkillsRaw(e.target.value)} placeholder="HACCP, Yamaha, VMS" /></div>
                    <div><Label>Description</Label><Textarea value={oForm.description} onChange={(e) => setOForm({ ...oForm, description: e.target.value })} rows={4} /></div>
                  </div>
                  <DialogFooter><Button onClick={submitOffer}>{editOffer ? "Enregistrer" : "Publier"}</Button></DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {offers.map((o) => (
                <Card key={o.id} className="hover:shadow-lg transition">
                  <CardContent className="p-5 space-y-3">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <h3 className="font-semibold text-lg">{o.title}</h3>
                        <p className="text-sm text-muted-foreground">{o.company} · <MapPin className="inline h-3 w-3" /> {o.city}</p>
                      </div>
                      <Badge variant="outline">{o.contract}</Badge>
                    </div>
                    <div className="flex flex-wrap gap-1">{o.skills.map((s) => <Badge key={s} variant="secondary">{s}</Badge>)}</div>
                    <p className="text-sm text-muted-foreground line-clamp-2">{o.description}</p>
                    <p className="text-sm font-medium text-primary">{o.salary}</p>
                    <div className="flex gap-2 pt-2 border-t">
                      <Button size="sm" onClick={() => setApplyOffer(o)}><Send className="h-3.5 w-3.5 mr-1" /> Postuler</Button>
                      <Button size="sm" variant="outline" onClick={() => startEdit(o)}><Pencil className="h-3.5 w-3.5" /></Button>
                      <Button size="sm" variant="ghost" onClick={() => { setOffers((arr) => arr.filter((x) => x.id !== o.id)); toast({ title: "Offre supprimée" }); }}><Trash2 className="h-3.5 w-3.5 text-rose-500" /></Button>
                      <Badge variant="secondary" className="ml-auto">{apps.filter(a => a.offerId === o.id).length} cand.</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {offers.length === 0 && <p className="text-muted-foreground col-span-2 text-center py-12">Aucune offre publiée.</p>}
            </div>
          </TabsContent>

          {/* APPLICATIONS */}
          <TabsContent value="apps" className="space-y-4">
            <h2 className="text-xl font-semibold">Suivi des candidatures</h2>
            <div className="grid gap-4 md:grid-cols-4">
              {(Object.keys(STATUS_META) as AppStatus[]).map((st) => (
                <div key={st} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${STATUS_META[st].color}`} />
                    <h3 className="font-semibold text-sm">{STATUS_META[st].label}</h3>
                    <Badge variant="secondary" className="ml-auto">{apps.filter((a) => a.status === st).length}</Badge>
                  </div>
                  <div className="space-y-2">
                    {apps.filter((a) => a.status === st).map((a) => {
                      const offer = offers.find((o) => o.id === a.offerId);
                      return (
                        <Card key={a.id}><CardContent className="p-3 space-y-2">
                          <p className="font-medium text-sm">{a.candidate}</p>
                          <p className="text-xs text-muted-foreground">{offer?.title ?? "Offre supprimée"}</p>
                          <p className="text-xs text-muted-foreground">{a.email} · {a.phone}</p>
                          <Select value={a.status} onValueChange={(v: AppStatus) => setAppStatus(a.id, v)}>
                            <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                            <SelectContent>{(Object.keys(STATUS_META) as AppStatus[]).map((s) => <SelectItem key={s} value={s}>{STATUS_META[s].label}</SelectItem>)}</SelectContent>
                          </Select>
                        </CardContent></Card>
                      );
                    })}
                    {apps.filter((a) => a.status === st).length === 0 && <p className="text-xs text-muted-foreground italic">—</p>}
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* TALENTS DIRECTORY */}
          <TabsContent value="talents" className="space-y-4">
            <Card><CardContent className="p-4 grid gap-3 md:grid-cols-4">
              <div className="md:col-span-2 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input value={tq} onChange={(e) => setTq(e.target.value)} placeholder="Nom, métier, compétence…" className="pl-9" />
              </div>
              <Select value={tCert} onValueChange={setTCert}>
                <SelectTrigger><Filter className="h-4 w-4 mr-1" /><SelectValue placeholder="Certification" /></SelectTrigger>
                <SelectContent><SelectItem value="all">Toutes certifications</SelectItem>{allCerts.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
              <Select value={tCity} onValueChange={setTCity}>
                <SelectTrigger><MapPin className="h-4 w-4 mr-1" /><SelectValue placeholder="Ville" /></SelectTrigger>
                <SelectContent><SelectItem value="all">Toutes villes</SelectItem>{allCities.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </CardContent></Card>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTalents.map((t) => (
                <Card key={t.id} className="hover:shadow-xl transition group">
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-start gap-3">
                      <Avatar className="h-14 w-14 ring-2 ring-primary/20"><AvatarImage src={t.avatar} /><AvatarFallback>{t.name.charAt(0)}</AvatarFallback></Avatar>
                      <div className="flex-1">
                        <h3 className="font-semibold">{t.name}</h3>
                        <p className="text-sm text-muted-foreground">{t.title}</p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1"><MapPin className="h-3 w-3" /> {t.city} · {t.experience} ans</p>
                      </div>
                      <div className="flex items-center gap-1 text-amber-500 text-sm font-medium"><Star className="h-4 w-4 fill-current" />{t.rating}</div>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 italic">{t.bio}</p>
                    <div>
                      <p className="text-xs font-medium mb-1 flex items-center gap-1"><Award className="h-3 w-3 text-emerald-600" /> Certifications</p>
                      <div className="flex flex-wrap gap-1">
                        {t.certifications.map((c) => (
                          <Badge key={c} className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-emerald-200">{c}</Badge>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {t.skills.map((s) => <Badge key={s} variant="outline" className="text-xs">{s}</Badge>)}
                    </div>
                    <div className="flex gap-2 pt-2 border-t">
                      <Button size="sm" className="flex-1"><UserPlus className="h-3.5 w-3.5 mr-1" /> Contacter</Button>
                      <Button size="sm" variant="outline">Voir profil</Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {filteredTalents.length === 0 && <p className="col-span-3 text-center text-muted-foreground py-12">Aucun talent ne correspond aux filtres.</p>}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Apply Dialog */}
      <Dialog open={!!applyOffer} onOpenChange={(o) => !o && setApplyOffer(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Postuler — {applyOffer?.title}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Nom complet</Label><Input value={aForm.candidate} onChange={(e) => setAForm({ ...aForm, candidate: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Email</Label><Input type="email" value={aForm.email} onChange={(e) => setAForm({ ...aForm, email: e.target.value })} /></div>
              <div><Label>Téléphone</Label><Input value={aForm.phone} onChange={(e) => setAForm({ ...aForm, phone: e.target.value })} /></div>
            </div>
            <div><Label>Lettre de motivation</Label><Textarea rows={4} value={aForm.cover} onChange={(e) => setAForm({ ...aForm, cover: e.target.value })} /></div>
          </div>
          <DialogFooter><Button onClick={submitApply}><Send className="h-4 w-4 mr-1" /> Envoyer ma candidature</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
