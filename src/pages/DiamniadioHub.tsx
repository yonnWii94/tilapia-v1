import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { Building2, Truck, Factory, MapPin, Warehouse, Zap, Network, ArrowRight, Briefcase, FileUp, Calendar, Send, Paperclip } from "lucide-react";

const SERVICES = [
  { id: "logistique", title: "Plateforme logistique multimodale", desc: "Stockage frigorifique, cross-docking et accès TER vers Dakar et l'AIBD.", icon: Truck, img: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80" },
  { id: "usine", title: "Usines clés-en-main", desc: "Lots industriels équipés pour transformation halieutique à grande échelle.", icon: Factory, img: "https://images.unsplash.com/photo-1565793298595-6a879b1d9492?auto=format&fit=crop&w=800&q=80" },
  { id: "entrepot", title: "Entrepôts mutualisés", desc: "Chambres froides partagées 0°C / -25°C avec traçabilité IoT.", icon: Warehouse, img: "https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=800&q=80" },
  { id: "energie", title: "Énergie compétitive", desc: "Tarifs industriels + production solaire dédiée pour réduire les coûts.", icon: Zap, img: "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=800&q=80" },
];

const OPPORTUNITIES = [
  { id: "thon", title: "Appel à projets — Transformation thon", date: "Clôture 30 juin 2026", budget: "500 M FCFA" },
  { id: "frigo", title: "Concession entrepôt frigorifique 5 000 m²", date: "Disponibilité Q3 2026", budget: "Bail 15 ans" },
  { id: "derfj", title: "Subvention DER/FJ — Aquaculture industrielle", date: "Permanent", budget: "Jusqu'à 100 M FCFA" },
];

interface Request {
  id: string;
  serviceType: string;
  company: string;
  contact: string;
  email: string;
  date: string;
  description: string;
  attachments: { name: string; size: number }[];
  status: "envoyee" | "en_cours" | "validee" | "refusee";
  createdAt: string;
}

const LS = "diamniadio_requests_v1";

export default function DiamniadioHub() {
  const [requests, setRequests] = useState<Request[]>(() => {
    try { const r = localStorage.getItem(LS); if (r) return JSON.parse(r); } catch {}
    return [];
  });
  useEffect(() => localStorage.setItem(LS, JSON.stringify(requests)), [requests]);

  const [open, setOpen] = useState(false);
  const [presel, setPresel] = useState<string | undefined>();
  const [form, setForm] = useState({ serviceType: "", company: "", contact: "", email: "", date: "", description: "" });
  const [files, setFiles] = useState<File[]>([]);

  const openWithService = (id: string, label: string) => {
    setPresel(id);
    setForm((f) => ({ ...f, serviceType: label }));
    setOpen(true);
  };

  const submit = () => {
    if (!form.serviceType || !form.company || !form.email) { toast({ title: "Champs requis manquants", variant: "destructive" as any }); return; }
    const req: Request = {
      id: `req${Date.now()}`,
      ...form,
      attachments: files.map((f) => ({ name: f.name, size: f.size })),
      status: "envoyee",
      createdAt: new Date().toISOString(),
    };
    setRequests((arr) => [req, ...arr]);
    toast({ title: "Demande envoyée", description: `Référence ${req.id.toUpperCase()}` });
    setOpen(false); setFiles([]); setForm({ serviceType: "", company: "", contact: "", email: "", date: "", description: "" });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="relative h-72 overflow-hidden">
        <img src="https://images.unsplash.com/photo-1565008447742-97f6f38c985c?auto=format&fit=crop&w=1600&q=80" alt="Diamniadio" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-900/60 to-blue-900/50" />
        <div className="relative max-w-7xl mx-auto px-6 h-full flex items-end pb-8">
          <div className="text-white space-y-2">
            <Badge variant="secondary" className="bg-amber-400 text-slate-900 hover:bg-amber-400">
              <Network className="h-3.5 w-3.5 mr-1" /> Pôle stratégique national
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold drop-shadow">Diamniadio Industrial Hub</h1>
            <p className="text-white/90 max-w-2xl flex items-center gap-2">
              <MapPin className="h-4 w-4" /> 30 km de Dakar · Connecté AIBD, TER, autoroute, port futur
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 space-y-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { l: "Hectares industriels", v: "300+" },
            { l: "Entreprises installées", v: "45" },
            { l: "Emplois directs", v: "8 200" },
            { l: "Capacité froid", v: "12 000 t" },
          ].map((s) => (
            <Card key={s.l}><CardContent className="p-4">
              <p className="text-3xl font-bold text-primary">{s.v}</p>
              <p className="text-sm text-muted-foreground">{s.l}</p>
            </CardContent></Card>
          ))}
        </div>

        <Tabs defaultValue="catalogue">
          <TabsList>
            <TabsTrigger value="catalogue">Services & opportunités</TabsTrigger>
            <TabsTrigger value="demandes">Mes demandes ({requests.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="catalogue" className="space-y-8">
            <section>
              <h2 className="text-2xl font-bold mb-4">Services industriels disponibles</h2>
              <div className="grid gap-5 md:grid-cols-2">
                {SERVICES.map((s) => (
                  <Card key={s.id} className="overflow-hidden group hover:shadow-xl transition">
                    <div className="relative h-44 overflow-hidden">
                      <img src={s.img} alt={s.title} className="w-full h-full object-cover group-hover:scale-105 transition" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                      <div className="absolute top-3 left-3 rounded-lg bg-white/95 p-2"><s.icon className="h-5 w-5 text-primary" /></div>
                    </div>
                    <CardContent className="p-5">
                      <h3 className="font-semibold text-lg">{s.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{s.desc}</p>
                      <div className="flex gap-2 mt-3">
                        <Button size="sm" onClick={() => openWithService(s.id, s.title)}><Send className="h-3.5 w-3.5 mr-1" /> Soumettre une demande</Button>
                        <Button size="sm" variant="link">Détails <ArrowRight className="h-4 w-4 ml-1" /></Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-4 flex items-center gap-2"><Briefcase className="h-6 w-6 text-primary" /> Opportunités en cours</h2>
              <div className="space-y-3">
                {OPPORTUNITIES.map((o) => (
                  <Card key={o.id}>
                    <CardContent className="p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                      <div>
                        <p className="font-semibold">{o.title}</p>
                        <p className="text-sm text-muted-foreground">{o.date}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant="outline">{o.budget}</Badge>
                        <Button size="sm" onClick={() => openWithService(o.id, o.title)}>Candidater</Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          </TabsContent>

          <TabsContent value="demandes" className="space-y-3">
            {requests.length === 0 && <p className="text-center text-muted-foreground py-12">Aucune demande pour le moment.</p>}
            {requests.map((r) => (
              <Card key={r.id}><CardContent className="p-5 space-y-2">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <p className="font-semibold">{r.serviceType}</p>
                    <p className="text-sm text-muted-foreground">{r.company} · {r.contact} · {r.email}</p>
                    {r.date && <p className="text-xs text-muted-foreground"><Calendar className="inline h-3 w-3 mr-1" />{r.date}</p>}
                  </div>
                  <Badge variant={r.status === "validee" ? "default" : "secondary"} className={
                    r.status === "validee" ? "bg-emerald-500" : r.status === "refusee" ? "bg-rose-500 text-white" : ""
                  }>{r.status}</Badge>
                </div>
                {r.description && <p className="text-sm text-muted-foreground">{r.description}</p>}
                {r.attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t">
                    {r.attachments.map((a, i) => (
                      <Badge key={i} variant="outline" className="gap-1"><Paperclip className="h-3 w-3" /> {a.name}</Badge>
                    ))}
                  </div>
                )}
              </CardContent></Card>
            ))}
          </TabsContent>
        </Tabs>

        <Card className="bg-gradient-to-r from-primary to-accent text-primary-foreground">
          <CardContent className="p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-2xl font-bold flex items-center gap-2"><Building2 className="h-6 w-6" /> Installez-vous à Diamniadio</h3>
              <p className="text-primary-foreground/90 mt-1">Accompagnement APIX, fiscalité avantageuse, zone franche industrielle.</p>
            </div>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild><Button size="lg" variant="secondary">Soumettre une demande</Button></DialogTrigger>
              <DialogContent className="max-w-xl">
                <DialogHeader><DialogTitle>Nouvelle demande Diamniadio</DialogTitle></DialogHeader>
                <div className="space-y-3">
                  <div>
                    <Label>Type de service / opportunité</Label>
                    <Select value={form.serviceType} onValueChange={(v) => setForm({ ...form, serviceType: v })}>
                      <SelectTrigger><SelectValue placeholder="Choisir…" /></SelectTrigger>
                      <SelectContent>
                        {[...SERVICES.map(s => s.title), ...OPPORTUNITIES.map(o => o.title)].map((t) => (
                          <SelectItem key={t} value={t}>{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>Entreprise</Label><Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} /></div>
                    <div><Label>Contact</Label><Input value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} /></div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
                    <div><Label>Date souhaitée</Label><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
                  </div>
                  <div><Label>Description du besoin</Label><Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
                  <div>
                    <Label>Pièces jointes</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Input type="file" multiple onChange={(e) => setFiles(Array.from(e.target.files ?? []))} className="cursor-pointer" />
                      <FileUp className="h-5 w-5 text-muted-foreground" />
                    </div>
                    {files.length > 0 && <p className="text-xs text-muted-foreground mt-1">{files.length} fichier(s) sélectionné(s)</p>}
                  </div>
                </div>
                <DialogFooter><Button onClick={submit}><Send className="h-4 w-4 mr-1" /> Envoyer la demande</Button></DialogFooter>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
