import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { videoTutorials, pdfGuides, upcomingWebinars, categoryLabels } from "@/data/formation";
import {
  Play,
  Search,
  FileText,
  Download,
  Users,
  Calendar,
  Clock,
  HelpCircle,
  ChevronRight,
  Headphones,
  BookOpen,
  Video,
} from "lucide-react";

const Formation = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("tous");

  const filters = [
    { id: "tous", label: "Tous" },
    { id: "pecheurs", label: "Pêcheurs" },
    { id: "mareyeurs", label: "Mareyeurs" },
    { id: "usiniers", label: "Usiniers" },
  ];

  const filteredVideos = videoTutorials.filter((video) => {
    const matchesSearch = video.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = activeFilter === "tous" || video.targetAudience === activeFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-white">
        <div className="container mx-auto px-4 py-8">
          {/* Breadcrumb */}
          <div className="mb-4 text-sm text-muted-foreground">
            <span className="text-primary hover:underline cursor-pointer">Accueil</span>
            <span className="mx-2">/</span>
            <span>Centre de Formation</span>
          </div>

          {/* Header */}
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Centre de Formation et d'Assistance</h1>
              <p className="mt-2 max-w-2xl text-muted-foreground">
                Accédez à nos ressources pédagogiques pour optimiser vos activités halieutiques et maîtriser les outils numériques.
              </p>
            </div>
            <Button variant="outline">
              <HelpCircle className="mr-2 h-4 w-4" />
              Besoin d'aide ?
            </Button>
          </div>

          {/* Search and Filters */}
          <Card className="mb-8">
            <CardContent className="p-6">
              <div className="relative mb-6">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Rechercher un tutoriel, un guide ou un webinaire..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="h-12 pl-12 text-base"
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm text-muted-foreground">Filtres :</span>
                {filters.map((filter) => (
                  <Button
                    key={filter.id}
                    variant={activeFilter === filter.id ? "default" : "outline"}
                    size="sm"
                    onClick={() => setActiveFilter(filter.id)}
                    className="rounded-full"
                  >
                    <Users className="mr-2 h-4 w-4" />
                    {filter.label}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Main Content Grid */}
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Left Column - Videos and PDFs */}
            <div className="lg:col-span-2 space-y-8">
              {/* Video Tutorials */}
              <section>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-xl font-semibold">
                    <Play className="h-5 w-5 text-primary" />
                    Tutoriels Vidéo
                  </h2>
                  <Button variant="link" className="text-primary">
                    Voir tout
                  </Button>
                </div>
                <div className="grid gap-6 sm:grid-cols-2">
                  {filteredVideos.slice(0, 4).map((video) => (
                    <Card key={video.id} className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group">
                      <div className="relative aspect-video bg-muted">
                        <img
                          src={video.id === "1" 
                            ? "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400" 
                            : "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400"
                          }
                          alt={video.title}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <div className="rounded-full bg-white/90 p-4">
                            <Play className="h-8 w-8 text-primary fill-primary" />
                          </div>
                        </div>
                        <div className="absolute bottom-2 right-2 rounded bg-black/70 px-2 py-1 text-xs text-white">
                          {video.duration}
                        </div>
                      </div>
                      <CardContent className="p-4">
                        <Badge variant="secondary" className="mb-2 text-xs">
                          {categoryLabels[video.category]}
                        </Badge>
                        <h3 className="font-semibold line-clamp-2">{video.title}</h3>
                        <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                          {video.description}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>

              {/* PDF Guides */}
              <section>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-xl font-semibold">
                    <FileText className="h-5 w-5 text-primary" />
                    Guides & Manuels PDF
                  </h2>
                </div>
                <div className="space-y-3">
                  {pdfGuides.map((guide) => (
                    <Card key={guide.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="flex items-center justify-between p-4">
                        <div className="flex items-center gap-4">
                          <div className="rounded-lg bg-red-100 p-3">
                            <FileText className="h-6 w-6 text-red-600" />
                          </div>
                          <div>
                            <h3 className="font-medium">{guide.title}</h3>
                            <p className="text-sm text-muted-foreground">
                              PDF • {guide.size} • Mis à jour le {guide.updatedAt}
                            </p>
                          </div>
                        </div>
                        <Button size="icon" variant="ghost">
                          <Download className="h-5 w-5" />
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            </div>

            {/* Right Column - Webinars and Support */}
            <div className="space-y-6">
              {/* Upcoming Webinars */}
              <Card className="bg-primary text-primary-foreground">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-primary-foreground">
                    <Video className="h-5 w-5" />
                    Webinaires à venir
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {upcomingWebinars.map((webinar) => (
                    <div key={webinar.id} className="space-y-3">
                      <div className="flex items-center gap-2 text-sm text-primary-foreground/80">
                        <Calendar className="h-4 w-4" />
                        <span className="uppercase">{webinar.date}</span>
                        <span>•</span>
                        <Clock className="h-4 w-4" />
                        <span>{webinar.time}</span>
                      </div>
                      <h4 className="font-semibold">{webinar.title}</h4>
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-primary-foreground/20" />
                        <span className="text-sm">{webinar.speaker}, {webinar.speakerRole}</span>
                      </div>
                      <Button className="w-full bg-primary-foreground text-primary hover:bg-primary-foreground/90">
                        S'inscrire gratuitement
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Support Card */}
              <Card>
                <CardContent className="p-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                    <Headphones className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="mb-2 text-lg font-semibold">
                    Besoin d'un accompagnement personnalisé ?
                  </h3>
                  <p className="mb-4 text-sm text-muted-foreground">
                    Nos agents sont disponibles pour vous aider à prendre en main la plateforme ou répondre à vos questions techniques.
                  </p>
                  <Button variant="outline" className="w-full">
                    Contacter le support
                  </Button>
                </CardContent>
              </Card>

              {/* FAQ Link */}
              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <BookOpen className="h-5 w-5 text-primary" />
                    <span className="font-medium">Foire aux questions</span>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
    </div>
  );
};

export default Formation;
