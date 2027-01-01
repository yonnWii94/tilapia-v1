import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Search, MapPin, Star, Award, Users, ArrowUpDown } from "lucide-react";
import { talentsData } from "@/data/talents";

export default function TalentsAnnuaire() {
  const [q, setQ] = useState("");
  const [competence, setCompetence] = useState("all");
  const [certif, setCertif] = useState("all");
  const [region, setRegion] = useState("all");
  const [tri, setTri] = useState<"note" | "experience" | "nom">("note");

  const allCompetences = useMemo(() => Array.from(new Set(talentsData.flatMap(t => t.competences))).sort(), []);
  const allCertifs = useMemo(() => Array.from(new Set(talentsData.flatMap(t => t.certifications))).sort(), []);
  const allRegions = useMemo(() => Array.from(new Set(talentsData.map(t => t.region))).sort(), []);

  const filtered = useMemo(() => {
    let arr = talentsData.filter(t => {
      const matchQ = !q || [t.nom, t.metier, t.ville, ...t.competences].join(" ").toLowerCase().includes(q.toLowerCase());
      const matchC = competence === "all" || t.competences.includes(competence);
      const matchCert = certif === "all" || t.certifications.includes(certif);
      const matchR = region === "all" || t.region === region;
      return matchQ && matchC && matchCert && matchR;
    });
    arr = [...arr].sort((a, b) => {
      if (tri === "note") return b.note - a.note;
      if (tri === "experience") return b.experienceAns - a.experienceAns;
      return a.nom.localeCompare(b.nom);
    });
    return arr;
  }, [q, competence, certif, region, tri]);

  return (
    <div className="p-4 md:p-6 space-y-6 bg-white min-h-screen">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><Users className="h-6 w-6 text-primary" /> Annuaire des Talents Certifiés</h1>
        <p className="text-sm text-muted-foreground">{filtered.length} profil(s) disponible(s)</p>
      </div>

      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Nom, métier, ville, compétence…" className="pl-9" value={q} onChange={e=>setQ(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            <Select value={competence} onValueChange={setCompetence}>
              <SelectTrigger><SelectValue placeholder="Compétence" /></SelectTrigger>
              <SelectContent><SelectItem value="all">Toutes compétences</SelectItem>
                {allCompetences.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={certif} onValueChange={setCertif}>
              <SelectTrigger><SelectValue placeholder="Certification" /></SelectTrigger>
              <SelectContent><SelectItem value="all">Toutes certifications</SelectItem>
                {allCertifs.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={region} onValueChange={setRegion}>
              <SelectTrigger><SelectValue placeholder="Région" /></SelectTrigger>
              <SelectContent><SelectItem value="all">Toutes régions</SelectItem>
                {allRegions.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={tri} onValueChange={(v: any)=>setTri(v)}>
              <SelectTrigger><ArrowUpDown className="h-3 w-3 mr-1" /><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="note">Trier: Note</SelectItem>
                <SelectItem value="experience">Trier: Expérience</SelectItem>
                <SelectItem value="nom">Trier: Nom</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map(t => (
          <Link key={t.id} to={`/talents/${t.id}`}>
            <Card className="hover:border-primary transition cursor-pointer h-full">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Avatar className="h-14 w-14"><AvatarImage src={t.photo} /><AvatarFallback>{t.nom[0]}</AvatarFallback></Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{t.nom}</p>
                    <p className="text-xs text-muted-foreground truncate">{t.metier}</p>
                    <div className="flex items-center gap-2 mt-1 text-[10px] text-muted-foreground">
                      <MapPin className="h-3 w-3" />{t.ville}
                      <Star className="h-3 w-3 text-amber-500 fill-amber-500 ml-1" />{t.note}
                      <span className="ml-1">{t.experienceAns} ans</span>
                    </div>
                  </div>
                  {t.disponible && <Badge className="text-[9px]">Dispo</Badge>}
                </div>
                <div className="flex flex-wrap gap-1 mt-3">
                  {t.competences.slice(0, 3).map(c => <Badge key={c} variant="secondary" className="text-[9px]">{c}</Badge>)}
                </div>
                <div className="flex flex-wrap gap-1 mt-1">
                  {t.certifications.map(c => (
                    <Badge key={c} variant="outline" className="text-[9px] gap-0.5"><Award className="h-2.5 w-2.5" />{c}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
