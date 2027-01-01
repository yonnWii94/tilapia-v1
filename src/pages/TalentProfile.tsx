import { useParams, Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, MapPin, Star, Award, Mail, Phone, Languages, Briefcase, MessageSquare } from "lucide-react";
import { talentsData } from "@/data/talents";

export default function TalentProfile() {
  const { id } = useParams();
  const talent = talentsData.find(t => t.id === id);

  if (!talent) return (
    <div className="p-6"><p>Profil introuvable.</p><Link to="/talents" className="text-primary underline">Retour</Link></div>
  );

  return (
    <div className="p-4 md:p-6 space-y-6 bg-white min-h-screen">
      <Link to="/talents" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary"><ArrowLeft className="h-4 w-4 mr-1" />Annuaire</Link>

      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-6">
            <Avatar className="h-28 w-28"><AvatarImage src={talent.photo} /><AvatarFallback>{talent.nom[0]}</AvatarFallback></Avatar>
            <div className="flex-1">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <h1 className="text-2xl font-bold">{talent.nom}</h1>
                  <p className="text-muted-foreground">{talent.metier}</p>
                  <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{talent.ville}, {talent.region}</span>
                    <span className="flex items-center gap-1"><Star className="h-3 w-3 text-amber-500 fill-amber-500" />{talent.note}</span>
                    <span className="flex items-center gap-1"><Briefcase className="h-3 w-3" />{talent.experienceAns} ans</span>
                  </div>
                </div>
                {talent.disponible && <Badge className="bg-green-600">Disponible</Badge>}
              </div>
              <div className="flex gap-2 mt-4">
                <Button size="sm"><MessageSquare className="h-3 w-3 mr-1" />Contacter</Button>
                <Button size="sm" variant="outline"><Mail className="h-3 w-3 mr-1" />Email</Button>
                <Button size="sm" variant="outline"><Phone className="h-3 w-3 mr-1" />Appeler</Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base">À propos</CardTitle></CardHeader>
          <CardContent><p className="text-sm text-muted-foreground">{talent.bio}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Contact</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p className="flex items-center gap-2"><Mail className="h-3 w-3" />{talent.email}</p>
            <p className="flex items-center gap-2"><Phone className="h-3 w-3" />{talent.tel}</p>
            <p className="flex items-center gap-2"><Languages className="h-3 w-3" />{talent.langues.join(", ")}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Compétences & Certifications</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div>
            <p className="text-xs font-semibold mb-2">Compétences</p>
            <div className="flex flex-wrap gap-1">{talent.competences.map(c => <Badge key={c} variant="secondary">{c}</Badge>)}</div>
          </div>
          <div>
            <p className="text-xs font-semibold mb-2">Certifications</p>
            <div className="flex flex-wrap gap-1">{talent.certifications.map(c => (
              <Badge key={c} variant="outline" className="gap-1"><Award className="h-3 w-3" />{c}</Badge>
            ))}</div>
          </div>
        </CardContent>
      </Card>

      {talent.realisations.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Réalisations</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {talent.realisations.map((r, i) => (
              <div key={i} className="border-l-2 border-primary pl-3">
                <p className="text-sm font-semibold">{r.titre} <span className="text-xs text-muted-foreground">({r.annee})</span></p>
                <p className="text-xs text-muted-foreground">{r.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
