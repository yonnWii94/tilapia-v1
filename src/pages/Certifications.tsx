import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Award,
  BookOpen,
  Clock,
  Download,
  Lock,
  Search,
  CheckCircle,
  AlertCircle,
  Sparkles,
  RefreshCw,
  Navigation,
  ShieldCheck,
  Briefcase,
  FileText,
} from "lucide-react";
import {
  certificationStats,
  certifications,
  domainLabels,
  recommendedCourses,
} from "@/data/certifications";

const iconMap: Record<string, React.ElementType> = {
  navigation: Navigation,
  "shield-check": ShieldCheck,
  briefcase: Briefcase,
  "file-badge": FileText,
  anchor: Navigation,
  "heart-pulse": ShieldCheck,
};

const Certifications = () => {
  const [filter, setFilter] = useState<"all" | "certified">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredCertifications = certifications.filter((cert) => {
    const matchesFilter = filter === "all" || cert.status === "completed";
    const matchesSearch = cert.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusInfo = (status: string) => {
    switch (status) {
      case "completed":
        return { label: "Terminé", color: "text-green-600", icon: CheckCircle };
      case "in_progress":
        return { label: "En attente", color: "text-orange-500", icon: Clock };
      case "expired":
        return { label: "Expiré", color: "text-red-500", icon: AlertCircle };
      default:
        return { label: status, color: "text-muted-foreground", icon: Clock };
    }
  };

  return (
    <div className="min-h-screen bg-white">
        <div className="container max-w-6xl px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">
              Suivi des Formations et Certifications
            </h1>
            <p className="mt-2 text-muted-foreground">
              Gérez vos compétences professionnelles et accédez à vos documents officiels 
              signés numériquement.
            </p>
          </div>

          {/* Stats Cards */}
          <div className="mb-8 grid gap-4 md:grid-cols-3">
            <Card className="border-2 border-border/50">
              <CardContent className="flex items-start gap-4 p-6">
                <div className="rounded-xl bg-green-100 p-3">
                  <Award className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Certificats obtenus</p>
                  <p className="text-4xl font-bold text-foreground">
                    {certificationStats.certificatesObtained}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 border-border/50">
              <CardContent className="flex items-start gap-4 p-6">
                <div className="rounded-xl bg-blue-100 p-3">
                  <BookOpen className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Formations en cours</p>
                  <p className="text-4xl font-bold text-foreground">
                    0{certificationStats.coursesInProgress}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 border-border/50">
              <CardContent className="flex items-start gap-4 p-6">
                <div className="rounded-xl bg-primary/10 p-3">
                  <Clock className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Heures complétées</p>
                  <p className="text-4xl font-bold text-foreground">
                    {certificationStats.hoursCompleted}h
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Certifications Table */}
          <Card className="mb-8 border-2 border-border/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="text-xl">Liste des Certifications et Cours</CardTitle>
              <div className="flex gap-2">
                <Button
                  variant={filter === "all" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilter("all")}
                >
                  Tous
                </Button>
                <Button
                  variant={filter === "certified" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilter("certified")}
                >
                  Certifiés
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher un cours, un diplôme..."
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Cours / Certification</TableHead>
                    <TableHead>Niveau / Domaine</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Dernière mise à jour</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCertifications.map((cert) => {
                    const status = getStatusInfo(cert.status);
                    const StatusIcon = status.icon;
                    const CertIcon = iconMap[cert.icon] || Award;
                    const domain = domainLabels[cert.domain];

                    return (
                      <TableRow key={cert.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                              <CertIcon className="h-5 w-5 text-primary" />
                            </div>
                            <span className="font-medium">{cert.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={domain.color}>
                            {domain.label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className={`flex items-center gap-2 ${status.color}`}>
                            <StatusIcon className="h-4 w-4" />
                            <span className="text-sm font-medium">{status.label}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {cert.completedDate || cert.expiryDate 
                            ? (cert.status === "expired" 
                              ? `Expiré le ${cert.expiryDate}` 
                              : cert.completedDate)
                            : "En cours..."}
                        </TableCell>
                        <TableCell className="text-right">
                          {cert.status === "completed" ? (
                            <Button size="sm" className="gap-2">
                              <Download className="h-4 w-4" />
                              Certificat
                            </Button>
                          ) : cert.status === "expired" ? (
                            <Button size="sm" variant="secondary" className="gap-2">
                              <RefreshCw className="h-4 w-4" />
                              Renouveler
                            </Button>
                          ) : (
                            <Button size="sm" variant="outline" className="gap-2" disabled>
                              <Lock className="h-4 w-4" />
                              Certificat
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Recommended Courses */}
          <div className="mb-8">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-bold text-foreground">
                  Recommandations pour votre profil
                </h2>
              </div>
              <Button variant="link" className="text-primary">
                Voir tout le catalogue
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {recommendedCourses.map((course) => (
                <Card key={course.id} className="overflow-hidden border-2 border-border/50">
                  <img
                    src={course.image}
                    alt={course.title}
                    className="aspect-video w-full object-cover"
                  />
                  <CardContent className="p-4">
                    <Badge variant="secondary" className="mb-2">
                      {course.category}
                    </Badge>
                    <h3 className="font-semibold text-foreground">{course.title}</h3>
                    <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>{course.duration}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
    </div>
  );
};

export default Certifications;
