import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Lightbulb,
  TrendingUp,
  FileText,
  ExternalLink,
  User,
  Users,
  Rocket,
  FlaskConical,
  Calendar,
  DollarSign,
  MessageSquare,
  Download,
  Lock,
  Code,
  CheckCircle2,
} from "lucide-react";
import {
  innovationStats,
  innovations,
  categoryFilters,
  callForProjects,
  oapiResources,
} from "@/data/innovations";

export default function Innovations() {
  const [selectedCategory, setSelectedCategory] = useState("all");

  const filteredInnovations = selectedCategory === "all"
    ? innovations
    : innovations.filter((i) => i.category === selectedCategory);

  const getInventorIcon = (type: string) => {
    switch (type) {
      case "individual": return <User className="h-4 w-4" />;
      case "cooperative": return <Users className="h-4 w-4" />;
      case "startup": return <Rocket className="h-4 w-4" />;
      case "laboratory": return <FlaskConical className="h-4 w-4" />;
      default: return <User className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-7xl px-4 py-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <Badge className="mb-2 bg-primary/10 text-primary">⚡ SÉNÉGAL INNOVATION</Badge>
            <h1 className="text-3xl font-bold text-foreground">Innovation et Valorisation des Brevets Locaux</h1>
            <p className="mt-2 text-muted-foreground max-w-2xl">
              Gérez et valorisez le patrimoine intellectuel de la pêche artisanale et industrielle du Sénégal en collaboration avec l'OAPI.
            </p>
          </div>
          <Button variant="outline" className="gap-2 flex-shrink-0">
            <ExternalLink className="h-4 w-4" />Consulter l'OAPI
          </Button>
        </div>

        {/* Stats */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <Card className="bg-white">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">INVENTIONS VALIDÉES</p>
                  <p className="mt-2 text-3xl font-bold">{innovationStats.validated}</p>
                  <p className="mt-1 text-sm text-green-600">↗ {innovationStats.validatedChange}</p>
                </div>
                <CheckCircle2 className="h-5 w-5 text-green-500" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">BREVETS EN COURS</p>
                  <p className="mt-2 text-3xl font-bold">{innovationStats.pending}</p>
                  <p className="mt-1 text-sm text-green-600">↗ {innovationStats.pendingChange}</p>
                </div>
                <FileText className="h-5 w-5 text-primary" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">FONDS DE RECHERCHE</p>
                  <p className="mt-2 text-3xl font-bold">{innovationStats.fundingFCFA} FCFA</p>
                  <p className="mt-1 text-sm text-green-600">↗ {innovationStats.fundingChange}</p>
                </div>
                <TrendingUp className="h-5 w-5 text-coral" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-wrap gap-2 border-b pb-4">
          {categoryFilters.map((filter) => (
            <button key={filter.id} onClick={() => setSelectedCategory(filter.id)}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                selectedCategory === filter.id ? "border-b-2 border-primary text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}>
              {filter.label}
            </button>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Innovations Grid */}
          <div className="lg:col-span-2 grid gap-6 sm:grid-cols-2">
            {filteredInnovations.map((innovation) => (
              <Card key={innovation.id} className="bg-white overflow-hidden">
                <div className="relative h-48 bg-gradient-to-br from-primary/20 to-teal-500/20">
                  <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                    {innovation.badges.map((badge, idx) => (
                      <Badge key={idx} className={`text-xs ${
                        badge.includes("VALIDÉ") ? "bg-green-500 text-white"
                          : badge.includes("MÉDAILLE") ? "bg-amber-500 text-white"
                          : badge.includes("OPEN") ? "bg-purple-500 text-white"
                          : "bg-primary text-white"
                      }`}>{badge}</Badge>
                    ))}
                  </div>
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold">{innovation.title}</h3>
                  <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                    {getInventorIcon(innovation.inventorType)}{innovation.inventor}
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                    {innovation.refOAPI && (<><span className="text-muted-foreground">RÉF. OAPI</span><span className="text-right">{innovation.refOAPI}</span></>)}
                    {innovation.protection && (<><span className="text-muted-foreground">PROTECTION</span><span className="text-right text-primary">{innovation.protection}</span></>)}
                    {innovation.impact && (<><span className="text-muted-foreground">IMPACT</span><span className="text-right text-green-600">{innovation.impact}</span></>)}
                    {innovation.license && (<><span className="text-muted-foreground">TYPE LICENCE</span><span className="text-right">{innovation.license}</span></>)}
                    {innovation.compatibility && (<><span className="text-muted-foreground">COMPATIBILITÉ</span><span className="text-right text-primary">{innovation.compatibility}</span></>)}
                  </div>
                  <Button variant={innovation.status === "validated" ? "outline" : "ghost"} className="mt-4 w-full gap-2">
                    {innovation.status === "validated" ? (<><FileText className="h-4 w-4" />Voir Certificat</>) 
                      : innovation.status === "pending" ? (<><Lock className="h-4 w-4" />En attente de validation</>) 
                      : (<><Code className="h-4 w-4" />Accéder au dépôt</>)}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="bg-primary text-primary-foreground">
              <CardContent className="p-6">
                <Lightbulb className="h-8 w-8" />
                <h3 className="mt-4 text-xl font-bold">{callForProjects.title}</h3>
                <p className="mt-2 text-sm opacity-90">{callForProjects.description}</p>
                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm"><Calendar className="h-4 w-4" />Clôture le {callForProjects.deadline}</div>
                  <div className="flex items-center gap-2 text-sm"><DollarSign className="h-4 w-4" />Budget de {callForProjects.budget}</div>
                </div>
                <Button variant="secondary" className="mt-6 w-full">POSTULER MAINTENANT</Button>
              </CardContent>
            </Card>

            <Card className="bg-white">
              <CardHeader>
                <div className="flex items-center gap-2"><FileText className="h-5 w-5 text-primary" /><CardTitle>Ressources OAPI</CardTitle></div>
              </CardHeader>
              <CardContent className="space-y-3">
                {oapiResources.map((resource) => (
                  <div key={resource.id} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div className="flex items-center gap-2"><FileText className="h-4 w-4 text-muted-foreground" /><span className="text-sm">{resource.title}</span></div>
                    <Button variant="ghost" size="sm"><Download className="h-4 w-4" /></Button>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-muted/50">
              <CardContent className="p-6">
                <p className="text-xs font-semibold uppercase text-muted-foreground">SUPPORT EXPERT</p>
                <p className="mt-2 text-sm">Besoin d'aide pour protéger votre invention ?</p>
                <Button variant="outline" className="mt-4 w-full gap-2"><MessageSquare className="h-4 w-4" />Contacter un Consultant</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
