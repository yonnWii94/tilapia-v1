import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Users, Search, Star, MapPin, Briefcase, GraduationCap, MessageSquare,
  Heart, Award, Shield, Globe, Zap, TrendingUp, BookOpen, Eye,
  ThumbsUp, Share2, Clock, CheckCircle, UserPlus,
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar, PieChart, Pie, Cell } from "recharts";

const membres = [
  { id: "m1", nom: "Mamadou Diop", titre: "Capitaine de pirogue · 25 ans d'exp.", region: "Saint-Louis", competences: ["Navigation", "Pêche artisanale", "Sécurité mer"], badges: 12, connexions: 234, disponible: true, photo: "👨‍✈️", verifie: true },
  { id: "m2", nom: "Fatou Sow", titre: "Transformatrice de poisson certifiée", region: "Joal-Fadiouth", competences: ["Fumage", "Séchage", "HACCP"], badges: 8, connexions: 156, disponible: true, photo: "👩‍🍳", verifie: true },
  { id: "m3", nom: "Dr. Ibrahima Fall", titre: "Biologiste marin — CRODT", region: "Dakar", competences: ["Recherche", "Biodiversité", "Gestion stocks"], badges: 15, connexions: 412, disponible: false, photo: "👨‍🔬", verifie: true },
  { id: "m4", nom: "Awa Ndiaye", titre: "Formatrice en transformation", region: "Mbour", competences: ["Pédagogie", "Transformation", "Qualité"], badges: 10, connexions: 189, disponible: true, photo: "👩‍🏫", verifie: true },
  { id: "m5", nom: "Cheikh Wade", titre: "Mécanicien moteurs hors-bord", region: "Ziguinchor", competences: ["Mécanique", "Yamaha", "Électronique"], badges: 6, connexions: 98, disponible: true, photo: "👨‍🔧", verifie: false },
  { id: "m6", nom: "Mariama Ba", titre: "Directrice ONG Océan Bleu", region: "Dakar", competences: ["Management", "Développement durable", "Lobbying"], badges: 14, connexions: 567, disponible: true, photo: "👩‍💼", verifie: true },
];

const publications = [
  { id: "pub1", auteur: "Dr. Ibrahima Fall", photo: "👨‍🔬", date: "Il y a 2h", contenu: "📊 Nouvelle étude sur la migration du Thiof le long de la Petite Côte. Les données montrent un déplacement vers le sud de 15% par rapport à 2024. Implications importantes pour les quotas de la saison prochaine.", likes: 45, commentaires: 12, partages: 8 },
  { id: "pub2", auteur: "Fatou Sow", photo: "👩‍🍳", date: "Il y a 5h", contenu: "🎓 Fière d'avoir obtenu ma certification HACCP niveau 3 ! Merci à Formation Pêche Pro pour l'accompagnement. Prochaine étape : former les femmes de ma coopérative à Joal.", likes: 89, commentaires: 23, partages: 15 },
  { id: "pub3", auteur: "Mariama Ba", photo: "👩‍💼", date: "Hier", contenu: "🌊 L'ONG Océan Bleu lance un programme de mentorat pour les jeunes pêcheurs en reconversion. 50 places disponibles pour la formation en aquaculture durable. Inscriptions ouvertes !", likes: 134, commentaires: 42, partages: 56 },
];

const formations = [
  { id: "f1", titre: "Sécurité Maritime Avancée", organisme: "ANAM", duree: "5 jours", niveau: "Intermédiaire", inscrits: 45, places: 50, certifiant: true },
  { id: "f2", titre: "Transformation HACCP", organisme: "Formation Pêche Pro", duree: "3 jours", niveau: "Débutant", inscrits: 28, places: 30, certifiant: true },
  { id: "f3", titre: "Maintenance Moteurs Yamaha", organisme: "Atelier Ndar", duree: "10 jours", niveau: "Avancé", inscrits: 12, places: 15, certifiant: true },
  { id: "f4", titre: "Aquaculture Durable", organisme: "ONG Océan Bleu", duree: "2 semaines", niveau: "Débutant", inscrits: 38, places: 40, certifiant: false },
];

const competencesRadar = [
  { comp: "Navigation", valeur: 85 }, { comp: "Pêche", valeur: 90 },
  { comp: "Sécurité", valeur: 70 }, { comp: "Mécanique", valeur: 55 },
  { comp: "Transformation", valeur: 40 }, { comp: "Gestion", valeur: 60 },
];

const competencesRegion = [
  { region: "Dakar", pecheurs: 1200, formateurs: 45, experts: 32 },
  { region: "Saint-Louis", pecheurs: 890, formateurs: 28, experts: 15 },
  { region: "Mbour", pecheurs: 760, formateurs: 22, experts: 12 },
  { region: "Joal", pecheurs: 540, formateurs: 18, experts: 8 },
  { region: "Ziguinchor", pecheurs: 420, formateurs: 12, experts: 6 },
];

export default function ReseauPro() {
  const [search, setSearch] = useState("");
  const [metierFilter, setMetierFilter] = useState("all");

  return (
    <div className="min-h-screen bg-white">
      <div className="p-4 md:p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Users className="h-7 w-7 text-primary" /> Réseau Professionnel Halieutique
          </h1>
          <p className="text-sm text-muted-foreground">Connectez, formez et collaborez — Le LinkedIn de la pêche sénégalaise</p>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            { label: "Membres", value: "4 250", icon: Users },
            { label: "Connexions/jour", value: "156", icon: Share2 },
            { label: "Formations actives", value: "28", icon: GraduationCap },
            { label: "Badges délivrés", value: "1 280", icon: Award },
            { label: "Taux emploi", value: "87%", icon: TrendingUp },
          ].map((kpi) => (
            <Card key={kpi.label} className="bg-white border">
              <CardContent className="p-4 flex items-center gap-3">
                <kpi.icon className="h-6 w-6 text-primary" />
                <div>
                  <p className="text-xl font-bold text-foreground">{kpi.value}</p>
                  <p className="text-[10px] text-muted-foreground">{kpi.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="fil">
          <TabsList className="grid grid-cols-5 w-full">
            <TabsTrigger value="fil">Fil d'actualité</TabsTrigger>
            <TabsTrigger value="membres">Membres</TabsTrigger>
            <TabsTrigger value="formations">Formations</TabsTrigger>
            <TabsTrigger value="competences">Compétences</TabsTrigger>
            <TabsTrigger value="mentorat">Mentorat</TabsTrigger>
          </TabsList>

          {/* Fil d'actualité */}
          <TabsContent value="fil" className="space-y-4">
            {/* Publier */}
            <Card className="bg-white border">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-xl">👤</div>
                  <Input placeholder="Partagez une actualité, un conseil ou une offre..." className="flex-1" />
                  <Button size="sm">Publier</Button>
                </div>
              </CardContent>
            </Card>

            {publications.map((pub) => (
              <Card key={pub.id} className="bg-white border">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-xl">{pub.photo}</div>
                    <div>
                      <p className="font-semibold text-sm text-foreground">{pub.auteur}</p>
                      <p className="text-[10px] text-muted-foreground">{pub.date}</p>
                    </div>
                  </div>
                  <p className="text-sm text-foreground leading-relaxed">{pub.contenu}</p>
                  <div className="flex items-center gap-6 mt-4 pt-3 border-t">
                    <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary"><ThumbsUp className="h-4 w-4" />{pub.likes}</button>
                    <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary"><MessageSquare className="h-4 w-4" />{pub.commentaires}</button>
                    <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary"><Share2 className="h-4 w-4" />{pub.partages}</button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* Membres */}
          <TabsContent value="membres" className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Rechercher par nom, compétence ou région..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {membres.filter((m) => m.nom.toLowerCase().includes(search.toLowerCase()) || m.competences.some((c) => c.toLowerCase().includes(search.toLowerCase()))).map((m) => (
                <Card key={m.id} className="bg-white border">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-2xl shrink-0">{m.photo}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground text-sm">{m.nom}</span>
                          {m.verifie && <Shield className="h-4 w-4 text-primary" />}
                          <Badge variant={m.disponible ? "default" : "secondary"} className="text-[10px]">{m.disponible ? "Disponible" : "Occupé"}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">{m.titre}</p>
                        <p className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5"><MapPin className="h-3 w-3" />{m.region}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {m.competences.map((c) => <Badge key={c} variant="outline" className="text-[10px]">{c}</Badge>)}
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                            <span><Award className="h-3 w-3 inline" /> {m.badges} badges</span>
                            <span><Users className="h-3 w-3 inline" /> {m.connexions}</span>
                          </div>
                          <Button size="sm" variant="outline" className="h-7 text-xs gap-1"><UserPlus className="h-3 w-3" />Connecter</Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Formations */}
          <TabsContent value="formations" className="space-y-3">
            {formations.map((f) => (
              <Card key={f.id} className="bg-white border">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">{f.titre}</span>
                        {f.certifiant && <Badge className="text-[10px] bg-emerald-100 text-emerald-700">Certifiant</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{f.organisme} · {f.duree} · {f.niveau}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <Progress value={(f.inscrits / f.places) * 100} className="h-1.5 w-32" />
                        <span className="text-[10px] text-muted-foreground">{f.inscrits}/{f.places} places</span>
                      </div>
                    </div>
                    <Button size="sm">S'inscrire</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* Compétences */}
          <TabsContent value="competences" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card className="bg-white border">
                <CardHeader className="pb-2"><CardTitle className="text-sm">Mon profil de compétences</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <RadarChart data={competencesRadar}>
                      <PolarGrid stroke="#e5e7eb" />
                      <PolarAngleAxis dataKey="comp" tick={{ fontSize: 10 }} />
                      <Radar name="Niveau" dataKey="valeur" stroke="#3b82f6" fill="#3b82f680" />
                    </RadarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="bg-white border">
                <CardHeader className="pb-2"><CardTitle className="text-sm">Compétences par région</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={competencesRegion}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="region" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Bar dataKey="pecheurs" fill="#3b82f6" name="Pêcheurs" />
                      <Bar dataKey="formateurs" fill="#22c55e" name="Formateurs" />
                      <Bar dataKey="experts" fill="#f59e0b" name="Experts" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Mentorat */}
          <TabsContent value="mentorat" className="space-y-3">
            <Card className="bg-gradient-to-r from-primary/5 to-blue-50 border">
              <CardContent className="p-6 text-center">
                <GraduationCap className="h-12 w-12 text-primary mx-auto mb-3" />
                <h3 className="text-lg font-bold text-foreground">Programme de Mentorat</h3>
                <p className="text-sm text-muted-foreground mt-1">Connectez un expert avec un apprenant pour un accompagnement personnalisé</p>
                <div className="flex gap-3 justify-center mt-4">
                  <Button>Devenir Mentor</Button>
                  <Button variant="outline">Trouver un Mentor</Button>
                </div>
              </CardContent>
            </Card>
            {[
              { mentor: "Dr. Ibrahima Fall", mentore: "Abdou Sarr", sujet: "Gestion durable des stocks", progression: 65 },
              { mentor: "Awa Ndiaye", mentore: "Bineta Diallo", sujet: "Certification HACCP", progression: 40 },
              { mentor: "Mamadou Diop", mentore: "Moussa Gueye", sujet: "Navigation hauturière", progression: 85 },
            ].map((p, i) => (
              <Card key={i} className="bg-white border">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-sm text-foreground">{p.mentor} → {p.mentore}</p>
                      <p className="text-xs text-muted-foreground">{p.sujet}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Progress value={p.progression} className="h-2 w-24" />
                      <span className="text-xs font-medium">{p.progression}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
