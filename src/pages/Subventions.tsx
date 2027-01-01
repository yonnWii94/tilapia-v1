import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { programs, userRequests, paymentHistory, userStats, statusLabels } from "@/data/subventions";
import {
  Plus,
  Search,
  Wallet,
  FileText,
  Calendar,
  Download,
  ChevronRight,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Banknote,
} from "lucide-react";

const Subventions = () => {
  const [searchTerm, setSearchTerm] = useState("");

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("fr-SN", {
      style: "decimal",
      minimumFractionDigits: 0,
    }).format(amount) + " XOF";
  };

  const getStatusBadge = (status: string) => {
    const config = statusLabels[status] || { label: status, color: "secondary" };
    const colorClasses: Record<string, string> = {
      success: "bg-emerald-100 text-emerald-800",
      warning: "bg-amber-100 text-amber-800",
      destructive: "bg-red-100 text-red-800",
      default: "bg-primary/10 text-primary",
      secondary: "bg-muted text-muted-foreground",
    };
    return (
      <Badge className={colorClasses[config.color] || colorClasses.secondary}>
        {config.label}
      </Badge>
    );
  };

  const getProgramStatus = (status: string) => {
    if (status === "ouvert") return { label: "Éligible", color: "bg-emerald-500" };
    if (status === "ferme") return { label: "Fermé", color: "bg-red-500" };
    return { label: "Permanent", color: "bg-primary" };
  };

  const getUserRequestStatus = (programId: string) => {
    const request = userRequests.find((r) => r.programId === programId);
    if (!request) return null;
    return request.status;
  };

  return (
    <div className="min-h-screen bg-white">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Gestion des Subventions et Aides</h1>
              <p className="mt-1 max-w-2xl text-muted-foreground">
                Plateforme numérique officielle pour le suivi de vos éligibilités et demandes de soutien national à la filière pêche.
              </p>
            </div>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nouvelle demande
            </Button>
          </div>

          {/* Stats Cards */}
          <div className="mb-8 grid gap-4 sm:grid-cols-3">
            <Card className="border-l-4 border-l-primary">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                  <Wallet className="h-4 w-4" />
                  Total reçu (2024)
                </div>
                <p className="text-3xl font-bold">{formatCurrency(userStats.totalReceived)}</p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-amber-500">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                  <FileText className="h-4 w-4" />
                  Demandes en cours
                </div>
                <p className="text-3xl font-bold">{userStats.pendingRequests} <span className="text-base font-normal text-muted-foreground">dossiers</span></p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-emerald-500">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 text-sm text-amber-600 mb-1">
                  <Calendar className="h-4 w-4" />
                  Prochain versement
                </div>
                <p className="text-3xl font-bold">{formatCurrency(userStats.nextPayment)}</p>
              </CardContent>
            </Card>
          </div>

          {/* Available Programs */}
          <section className="mb-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Programmes Disponibles</h2>
              <Button variant="link" className="text-primary">
                Voir tous les programmes
              </Button>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {programs.slice(0, 3).map((program) => {
                const requestStatus = getUserRequestStatus(program.id);
                const statusConfig = getProgramStatus(program.status);
                
                return (
                  <Card key={program.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="relative h-40 bg-gradient-to-br from-primary/20 to-accent/20">
                      <img
                        src={
                          program.category === "carburant"
                            ? "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400"
                            : program.category === "equipement"
                            ? "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400"
                            : "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400"
                        }
                        alt={program.name}
                        className="h-full w-full object-cover"
                      />
                      <Badge className={`absolute right-3 top-3 ${statusConfig.color}`}>
                        {requestStatus 
                          ? statusLabels[requestStatus]?.label || requestStatus
                          : statusConfig.label
                        }
                      </Badge>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="mb-2 font-semibold">{program.name}</h3>
                      <p className="mb-4 text-sm text-muted-foreground line-clamp-2">
                        {program.description}
                      </p>
                      <div className="mb-4 space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Statut:</span>
                          <span className={
                            requestStatus === "approuve" ? "text-emerald-600 font-medium" :
                            requestStatus === "en_revision" ? "text-amber-600 font-medium" :
                            "text-muted-foreground"
                          }>
                            {requestStatus 
                              ? statusLabels[requestStatus]?.label 
                              : "À soumettre"
                            }
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">
                            {requestStatus === "approuve" ? "Montant:" : "Plafond:"}
                          </span>
                          <span className="font-semibold">{formatCurrency(program.maxAmount)}</span>
                        </div>
                      </div>
                      <Button 
                        className="w-full" 
                        variant={requestStatus ? "outline" : "default"}
                      >
                        {requestStatus === "approuve" ? "Détails du dossier" :
                         requestStatus === "en_revision" ? "Suivre l'étape" :
                         "Postuler maintenant"}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </section>

          {/* Payment History */}
          <section>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Banknote className="h-5 w-5 text-primary" />
                  Historique des Versements
                </CardTitle>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher un dossier..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-64 pl-9"
                  />
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-primary">Date du versement</TableHead>
                      <TableHead className="text-primary">Programme</TableHead>
                      <TableHead className="text-primary">Montant (XOF)</TableHead>
                      <TableHead className="text-primary">Mode</TableHead>
                      <TableHead className="text-primary">Justificatif</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paymentHistory.map((payment) => (
                      <TableRow key={payment.id}>
                        <TableCell>{payment.date}</TableCell>
                        <TableCell className="font-medium">{payment.programName}</TableCell>
                        <TableCell className="text-emerald-600 font-semibold">
                          {formatCurrency(payment.amount)}
                        </TableCell>
                        <TableCell>
                          {payment.method === "virement" && payment.bank 
                            ? `Virement ${payment.bank}`
                            : payment.method === "cheque"
                            ? "Chèque"
                            : "Espèces Agence"
                          }
                        </TableCell>
                        <TableCell>
                          <Button size="icon" variant="ghost">
                            <Download className="h-4 w-4 text-primary" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </section>
        </div>
    </div>
  );
};

export default Subventions;
