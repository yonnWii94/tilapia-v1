import { useEffect, useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";
import { BookOpen, Search, Play, Heart, Share2, ScrollText, Users, Mic, Camera, ShieldCheck, CheckCircle2, XCircle, Clock, Upload } from "lucide-react";

const SAVOIRS = [
  { title: "Le séchage du yet à Joal", region: "Joal-Fadiouth", master: "Maître Astou Faye", year: "depuis 1968", views: 1240, likes: 312, type: "Technique de transformation", img: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?auto=format&fit=crop&w=900&q=80" },
  { title: "Pêche aux filets dérivants en pirogue", region: "Saint-Louis", master: "Capitaine Modou Ndiaye", year: "transmission familiale 4 gén.", views: 3210, likes: 890, type: "Technique de pêche", img: "https://images.unsplash.com/photo-1545194445-dddb8f4487c6?auto=format&fit=crop&w=900&q=80" },
  { title: "Le fumage traditionnel du kéthiakh", region: "Cayar", master: "Maître Aminata Diop", year: "patrimoine UNESCO 2018", views: 2180, likes: 645, type: "Transformation artisanale", img: "https://images.unsplash.com/photo-1601314002592-b8734bca6604?auto=format&fit=crop&w=900&q=80" },
  { title: "Construction de la pirogue Lébou", region: "Yoff", master: "Charpentier Pape Sow", year: "savoir-faire millénaire", views: 1850, likes: 520, type: "Construction navale", img: "https://images.unsplash.com/photo-1507666664345-c49223375e33?auto=format&fit=crop&w=900&q=80" },
  { title: "Lecture des étoiles et des courants", region: "Mbour", master: "Vieux Cheikh Sarr", year: "navigation ancestrale", views: 980, likes: 410, type: "Navigation traditionnelle", img: "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=900&q=80" },
  { title: "Préparation du tambadiang", region: "Kafountine", master: "Maître Fatou Mané", year: "cuisine du terroir", views: 1430, likes: 380, type: "Gastronomie", img: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=900&q=80" },
];

type SubStatus = "en_attente" | "valide" | "rejete";

interface Submission {
  id: string;
  title: string;
  master: string;
  region: string;
  year: string;
  type: string;
  story: string;
  mediaName?: string;
  mediaType?: "audio" | "video" | "image";
  status: SubStatus;
  submittedBy: string;
  rejectReason?: string;
  createdAt: string;
}

const LS = "heritage_submissions_v1";

const SEED: Submission[] = [
  { id: "s1", title: "Chants des rameurs à Guet Ndar", master: "Vieux Aliou Sow", region: "Saint-Louis", year: "années 1950", type: "Tradition orale", story: "Mémoire des chants entonnés pour rythmer la mise à l'eau des grandes pirogues.", mediaName: "chant-rameurs.mp3", mediaType: "audio", status: "en_attente", submittedBy: "modou.ndiaye@halieutique.sn", createdAt: new Date().toISOString() },
];

function loadLS<T>(k: string, seed: T): T { try { const r = localStorage.getItem(k); if (r) return JSON.parse(r); } catch {} return seed; }

export default function HeritageTransmission() {
  const [q, setQ] = useState("");
  const filtered = SAVOIRS.filter((s) => `${s.title} ${s.region} ${s.master} ${s.type}`.toLowerCase().includes(q.toLowerCase()));

  const [subs, setSubs] = useState<Submission[]>(() => loadLS(LS, SEED));
  useEffect(() => localStorage.setItem(LS, JSON.stringify(subs)), [subs]);

  const [form, setForm] = useState({ title: "", master: "", region: "", year: "", type: "Technique de pêche", story: "", submittedBy: "" });
  const [media, setMedia] = useState<File | null>(null);

  const mediaKind = (f: File | null): Submission["mediaType"] | undefined => {
    if (!f) return undefined;
    if (f.type.startsWith("audio/")) return "audio";
    if (f.type.startsWith("video/")) return "video";
    if (f.type.startsWith("image/")) return "image";
    return undefined;
  };

  const submit = () => {
    if (!form.title || !form.master || !form.story) { toast({ title: "Titre, maître et récit requis", variant: "destructive" as any }); return; }
    const s: Submission = {
      id: `s${Date.now()}`, ...form,
      mediaName: media?.name, mediaType: mediaKind(media),
      status: "en_attente", createdAt: new Date().toISOString(),
    };
    setSubs((arr) => [s, ...arr]);
    toast({ title: "Témoignage soumis", description: "En attente de modération." });
    setForm({ title: "", master: "", region: "", year: "", type: "Technique de pêche", story: "", submittedBy: "" });
    setMedia(null);
  };

  const moderate = (id: string, status: SubStatus, reason?: string) =>
    setSubs((arr) => arr.map((s) => s.id === id ? { ...s, status, rejectReason: reason } : s));

  const stats = useMemo(() => ({
    pending: subs.filter((s) => s.status === "en_attente").length,
    approved: subs.filter((s) => s.status === "valide").length,
    rejected: subs.filter((s) => s.status === "rejete").length,
  }), [subs]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="relative h-72 overflow-hidden">
        <img src="https://images.unsplash.com/photo-1565538810643-b5bdb714032a?auto=format&fit=crop&w=1600&q=80" alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-amber-900/90 via-orange-800/70 to-rose-900/60 mix-blend-multiply" />
        <div className="relative max-w-7xl mx-auto px-6 h-full flex items-end pb-8">
          <div className="text-white space-y-2">
            <Badge variant="secondary" className="bg-white/20 text-white border-white/30 backdrop-blur">
              <ScrollText className="h-3.5 w-3.5 mr-1" /> Patrimoine halieutique sénégalais
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold drop-shadow">Héritage & Transmission</h1>
            <p className="text-white/90 max-w-2xl">Documenter, partager et préserver les savoir-faire des maîtres pêcheurs et transformatrices.</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { l: "Savoirs documentés", v: SAVOIRS.length, i: BookOpen },
            { l: "Témoignages reçus", v: subs.length, i: Mic },
            { l: "En modération", v: stats.pending, i: Clock },
            { l: "Validés", v: stats.approved, i: CheckCircle2 },
          ].map((s) => (
            <Card key={s.l}><CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600"><s.i className="h-5 w-5" /></div>
              <div><p className="text-2xl font-bold">{s.v}</p><p className="text-xs text-muted-foreground">{s.l}</p></div>
            </CardContent></Card>
          ))}
        </div>

        <Tabs defaultValue="savoirs">
          <TabsList>
            <TabsTrigger value="savoirs">Savoir-faire</TabsTrigger>
            <TabsTrigger value="contribuer">Soumettre un témoignage</TabsTrigger>
            <TabsTrigger value="moderation">Modération admin ({stats.pending})</TabsTrigger>
          </TabsList>

          <TabsContent value="savoirs" className="space-y-4">
            <div className="relative max-w-xl">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher une technique, une région, un maître…" className="pl-9 h-11" />
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((s) => (
                <Card key={s.title} className="overflow-hidden group hover:shadow-xl transition">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img src={s.img} alt={s.title} className="w-full h-full object-cover group-hover:scale-105 transition" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <Badge className="absolute top-2 left-2 bg-amber-500 hover:bg-amber-500">{s.type}</Badge>
                    <Button size="icon" className="absolute bottom-3 right-3 rounded-full h-12 w-12 bg-white/95 hover:bg-white text-amber-600">
                      <Play className="h-5 w-5 fill-current" />
                    </Button>
                  </div>
                  <CardContent className="p-4 space-y-2">
                    <h3 className="font-semibold line-clamp-2">{s.title}</h3>
                    <p className="text-sm text-muted-foreground">{s.master} — {s.region}</p>
                    <p className="text-xs text-muted-foreground italic">{s.year}</p>
                    <div className="flex items-center justify-between pt-2 border-t text-xs text-muted-foreground">
                      <span>{s.views} vues</span>
                      <div className="flex gap-3"><span className="flex items-center gap-1"><Heart className="h-3.5 w-3.5" />{s.likes}</span><Share2 className="h-3.5 w-3.5" /></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            {subs.filter((s) => s.status === "valide").length > 0 && (
              <div className="pt-4">
                <h3 className="font-semibold mb-3 flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Témoignages validés par la communauté</h3>
                <div className="grid gap-4 md:grid-cols-2">
                  {subs.filter((s) => s.status === "valide").map((s) => (
                    <Card key={s.id}><CardContent className="p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold">{s.title}</h4>
                        <Badge className="bg-emerald-500">{s.type}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{s.master} — {s.region} · {s.year}</p>
                      <p className="text-sm">{s.story}</p>
                      {s.mediaName && <Badge variant="outline" className="gap-1"><Mic className="h-3 w-3" /> {s.mediaName}</Badge>}
                    </CardContent></Card>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="contribuer">
            <Card>
              <CardContent className="p-6 space-y-4">
                <h3 className="text-xl font-bold">Partagez un savoir-faire</h3>
                <p className="text-sm text-muted-foreground">Pêcheur, transformatrice, charpentier ou aîné — aidez-nous à préserver votre savoir. Votre témoignage sera modéré avant publication.</p>
                <div className="grid md:grid-cols-2 gap-3">
                  <div><Label>Titre du savoir-faire</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
                  <div><Label>Région / village</Label><Input value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} /></div>
                  <div><Label>Maître / transmetteur</Label><Input value={form.master} onChange={(e) => setForm({ ...form, master: e.target.value })} /></div>
                  <div><Label>Année d'origine</Label><Input value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} /></div>
                  <div><Label>Catégorie</Label>
                    <select className="w-full h-10 rounded-md border bg-background px-3 text-sm" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                      {["Technique de pêche", "Transformation artisanale", "Construction navale", "Navigation traditionnelle", "Gastronomie", "Tradition orale"].map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div><Label>Votre email</Label><Input type="email" value={form.submittedBy} onChange={(e) => setForm({ ...form, submittedBy: e.target.value })} /></div>
                </div>
                <div><Label>Récit / témoignage</Label><Textarea rows={5} value={form.story} onChange={(e) => setForm({ ...form, story: e.target.value })} placeholder="Décrivez le savoir-faire, l'histoire, les gestes…" /></div>
                <div>
                  <Label>Fichier média (audio, vidéo ou image)</Label>
                  <Input type="file" accept="audio/*,video/*,image/*" onChange={(e) => setMedia(e.target.files?.[0] ?? null)} className="cursor-pointer" />
                  {media && <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1"><Upload className="h-3 w-3" /> {media.name} ({Math.round(media.size / 1024)} Ko)</p>}
                </div>
                <Button onClick={submit}><Mic className="h-4 w-4 mr-1" /> Soumettre le témoignage</Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="moderation" className="space-y-3">
            <Card className="bg-amber-50 border-amber-200"><CardContent className="p-4 flex items-center gap-2 text-amber-900 text-sm">
              <ShieldCheck className="h-4 w-4" /> Espace réservé aux modérateurs du patrimoine halieutique.
            </CardContent></Card>
            {subs.length === 0 && <p className="text-center text-muted-foreground py-8">Aucun témoignage à modérer.</p>}
            {subs.map((s) => (
              <Card key={s.id}><CardContent className="p-5 space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h4 className="font-semibold">{s.title} <span className="text-muted-foreground text-sm font-normal">— {s.type}</span></h4>
                    <p className="text-xs text-muted-foreground">{s.master} · {s.region} · {s.year} · soumis par {s.submittedBy || "anonyme"}</p>
                  </div>
                  <Badge className={
                    s.status === "valide" ? "bg-emerald-500" :
                    s.status === "rejete" ? "bg-rose-500 text-white" : "bg-amber-500"
                  }>{s.status}</Badge>
                </div>
                <p className="text-sm">{s.story}</p>
                {s.mediaName && <Badge variant="outline" className="gap-1">
                  {s.mediaType === "video" ? <Camera className="h-3 w-3" /> : s.mediaType === "image" ? <Camera className="h-3 w-3" /> : <Mic className="h-3 w-3" />} {s.mediaName}
                </Badge>}
                {s.rejectReason && <p className="text-xs text-rose-600 italic">Motif : {s.rejectReason}</p>}
                {s.status === "en_attente" && (
                  <div className="flex gap-2 pt-2 border-t">
                    <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => moderate(s.id, "valide")}>
                      <CheckCircle2 className="h-4 w-4 mr-1" /> Valider
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => {
                      const reason = window.prompt("Motif du refus ?") ?? "Non conforme";
                      moderate(s.id, "rejete", reason);
                    }}><XCircle className="h-4 w-4 mr-1" /> Rejeter</Button>
                  </div>
                )}
              </CardContent></Card>
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
