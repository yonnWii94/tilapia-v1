import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Award, Shield, Anchor, Eye, BookOpen, CheckCircle2, Clock, AlertTriangle,
  FileText, Download, ChevronRight, Users, Ship, Waves, LifeBuoy,
} from "lucide-react";
import { motion } from "framer-motion";

interface Permis {
  id: string;
  titre: string;
  categorie: string;
  description: string;
  duree: string;
  prix: string;
  prerequis: string[];
  modules: { nom: string; heures: number; complete: boolean }[];
  icon: any;
  niveau: "Débutant" | "Intermédiaire" | "Avancé" | "Expert";
  validite: string;
  organisme: string;
}

const permisData: Permis[] = [
  {
    id: "maitrenageur",
    titre: "Brevet de Maître Nageur Sauveteur",
    categorie: "Sauvetage",
    description: "Formation complète aux techniques de sauvetage aquatique, premiers secours et surveillance des zones de baignade côtières sénégalaises.",
    duree: "6 mois",
    prix: "350 000 FCFA",
    prerequis: ["Être âgé de 18 ans minimum", "Savoir nager 200m en moins de 4 min", "Certificat médical d'aptitude"],
    modules: [
      { nom: "Techniques de nage de sauvetage", heures: 40, complete: true },
      { nom: "Premiers secours aquatiques", heures: 30, complete: true },
      { nom: "Réglementation balnéaire", heures: 20, complete: false },
      { nom: "Surveillance et prévention", heures: 25, complete: false },
      { nom: "Stage pratique en mer", heures: 60, complete: false },
    ],
    icon: LifeBuoy,
    niveau: "Intermédiaire",
    validite: "5 ans",
    organisme: "Direction de la Protection Civile du Sénégal",
  },
  {
    id: "conducteur",
    titre: "Permis de Conduire de Bateau",
    categorie: "Navigation",
    description: "Permis obligatoire pour la conduite de bateaux motorisés dans les eaux territoriales sénégalaises, incluant pirogue motorisée et vedette.",
    duree: "3 mois",
    prix: "200 000 FCFA",
    prerequis: ["Être âgé de 16 ans minimum", "Certificat médical", "Test de natation 50m"],
    modules: [
      { nom: "Code maritime et balisage", heures: 25, complete: true },
      { nom: "Manœuvres de base", heures: 30, complete: true },
      { nom: "Navigation côtière", heures: 20, complete: true },
      { nom: "Sécurité et matériel", heures: 15, complete: false },
      { nom: "Examen pratique", heures: 10, complete: false },
    ],
    icon: Ship,
    niveau: "Débutant",
    validite: "10 ans",
    organisme: "Agence Nationale des Affaires Maritimes (ANAM)",
  },
  {
    id: "surveillant",
    titre: "Certificat de Surveillant de la Mer",
    categorie: "Surveillance",
    description: "Formation aux techniques de surveillance maritime, détection d'activités illicites et protection des zones de pêche au Sénégal.",
    duree: "4 mois",
    prix: "280 000 FCFA",
    prerequis: ["Être âgé de 21 ans minimum", "Permis de conduire bateau", "Casier judiciaire vierge"],
    modules: [
      { nom: "Droit maritime sénégalais", heures: 30, complete: true },
      { nom: "Techniques de surveillance", heures: 25, complete: false },
      { nom: "Utilisation radar/VMS", heures: 20, complete: false },
      { nom: "Communication radio VHF", heures: 15, complete: false },
      { nom: "Stage opérationnel", heures: 45, complete: false },
    ],
    icon: Eye,
    niveau: "Avancé",
    validite: "3 ans (renouvelable)",
    organisme: "Direction de la Protection et Surveillance des Pêches (DPSP)",
  },
  {
    id: "patron",
    titre: "Brevet de Patron de Pêche Artisanale",
    categorie: "Pêche",
    description: "Brevet professionnel pour diriger une pirogue de pêche artisanale avec équipage, incluant gestion des sorties et techniques de pêche durable.",
    duree: "8 mois",
    prix: "420 000 FCFA",
    prerequis: ["3 ans d'expérience en mer", "Permis de conduire bateau", "Formation premiers secours"],
    modules: [
      { nom: "Navigation hauturière", heures: 40, complete: false },
      { nom: "Techniques de pêche durable", heures: 35, complete: false },
      { nom: "Gestion d'équipage", heures: 20, complete: false },
      { nom: "Météorologie maritime", heures: 25, complete: false },
      { nom: "Maintenance moteur", heures: 30, complete: false },
      { nom: "Stage embarqué", heures: 80, complete: false },
    ],
    icon: Anchor,
    niveau: "Expert",
    validite: "5 ans",
    organisme: "École Nationale de Formation Maritime (ENFM)",
  },
  {
    id: "plongeur",
    titre: "Certificat de Plongeur Professionnel",
    categorie: "Plongée",
    description: "Certification pour la plongée professionnelle : inspection sous-marine, aquaculture et récupération de matériel dans les eaux sénégalaises.",
    duree: "5 mois",
    prix: "500 000 FCFA",
    prerequis: ["Brevet de natation", "Aptitude médicale renforcée", "18 ans minimum"],
    modules: [
      { nom: "Physique de la plongée", heures: 20, complete: false },
      { nom: "Techniques de plongée", heures: 50, complete: false },
      { nom: "Sécurité et décompression", heures: 25, complete: false },
      { nom: "Travaux sous-marins", heures: 30, complete: false },
      { nom: "Stage en mer", heures: 60, complete: false },
    ],
    icon: Waves,
    niveau: "Avancé",
    validite: "3 ans",
    organisme: "Centre de Plongée Professionnel de Dakar",
  },
];

const niveauColors: Record<string, string> = {
  "Débutant": "bg-emerald-100 text-emerald-700",
  "Intermédiaire": "bg-amber-100 text-amber-700",
  "Avancé": "bg-orange-100 text-orange-700",
  "Expert": "bg-destructive/10 text-destructive",
};

export default function PermisMaritimes() {
  const [selectedPermis, setSelectedPermis] = useState<Permis>(permisData[0]);

  const getProgress = (p: Permis) => {
    const done = p.modules.filter((m) => m.complete).length;
    return Math.round((done / p.modules.length) * 100);
  };

  return (
    <div className="p-4 md:p-6 space-y-6 bg-background min-h-screen">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-foreground flex items-center gap-2">
            <Award className="h-6 w-6 text-primary" />
            Permis & Certifications Maritimes
          </h1>
          <p className="text-sm text-muted-foreground">Obtenez vos brevets professionnels reconnus au Sénégal</p>
        </div>
        <Button size="sm"><FileText className="h-4 w-4 mr-1" />Mes Certificats</Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Permis disponibles", value: permisData.length, icon: Award },
          { label: "En cours", value: 2, icon: Clock },
          { label: "Obtenus", value: 1, icon: CheckCircle2 },
          { label: "Candidats actifs", value: "2 340", icon: Users },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <s.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-lg font-bold text-foreground">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Liste des permis */}
        <div className="space-y-3">
          {permisData.map((p) => {
            const progress = getProgress(p);
            return (
              <motion.div
                key={p.id}
                whileHover={{ scale: 1.01 }}
                onClick={() => setSelectedPermis(p)}
                className={`cursor-pointer rounded-xl border p-4 transition-colors ${
                  selectedPermis.id === p.id ? "border-primary bg-primary/5" : "border-border bg-card hover:bg-muted/50"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <p.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">{p.titre}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-[10px]">{p.categorie}</Badge>
                      <Badge className={`text-[10px] ${niveauColors[p.niveau]}`}>{p.niveau}</Badge>
                    </div>
                    {progress > 0 && (
                      <div className="mt-2">
                        <Progress value={progress} className="h-1.5" />
                        <p className="text-[10px] text-muted-foreground mt-0.5">{progress}% complété</p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Détail du permis */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <selectedPermis.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-base">{selectedPermis.titre}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">{selectedPermis.organisme}</p>
                  </div>
                </div>
                <Badge className={niveauColors[selectedPermis.niveau]}>{selectedPermis.niveau}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">{selectedPermis.description}</p>

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-lg bg-muted/50 p-3 text-center">
                  <Clock className="h-4 w-4 mx-auto text-primary mb-1" />
                  <p className="text-sm font-bold text-foreground">{selectedPermis.duree}</p>
                  <p className="text-[10px] text-muted-foreground">Durée</p>
                </div>
                <div className="rounded-lg bg-muted/50 p-3 text-center">
                  <Anchor className="h-4 w-4 mx-auto text-primary mb-1" />
                  <p className="text-sm font-bold text-foreground">{selectedPermis.prix}</p>
                  <p className="text-[10px] text-muted-foreground">Coût</p>
                </div>
                <div className="rounded-lg bg-muted/50 p-3 text-center">
                  <Shield className="h-4 w-4 mx-auto text-primary mb-1" />
                  <p className="text-sm font-bold text-foreground">{selectedPermis.validite}</p>
                  <p className="text-[10px] text-muted-foreground">Validité</p>
                </div>
              </div>

              {/* Prérequis */}
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-1">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />Prérequis
                </h4>
                <ul className="space-y-1">
                  {selectedPermis.prerequis.map((p, i) => (
                    <li key={i} className="text-xs text-muted-foreground flex items-center gap-2">
                      <ChevronRight className="h-3 w-3 text-primary" />{p}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Modules */}
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-1">
                  <BookOpen className="h-4 w-4 text-primary" />Programme ({selectedPermis.modules.reduce((s, m) => s + m.heures, 0)}h)
                </h4>
                <div className="space-y-2">
                  {selectedPermis.modules.map((m, i) => (
                    <div key={i} className={`flex items-center justify-between rounded-lg border p-3 ${m.complete ? "border-emerald-200 bg-emerald-50/50" : "border-border"}`}>
                      <div className="flex items-center gap-2">
                        {m.complete ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <Clock className="h-4 w-4 text-muted-foreground" />}
                        <span className="text-sm text-foreground">{m.nom}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">{m.heures}h</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <Button className="flex-1">S'inscrire à cette formation</Button>
                <Button variant="outline"><Download className="h-4 w-4 mr-1" />Programme PDF</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
