import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { cooperativeInfo, members, groupPurchases, solidarityFunds, roleLabels } from "@/data/cooperatives";
import {
  Users,
  Wallet,
  ShoppingCart,
  HandHeart,
  Plus,
  Search,
  MoreVertical,
  TrendingUp,
  Calendar,
  Phone,
  CheckCircle,
  Clock,
  AlertCircle,
  Fuel,
  Snowflake,
  Package,
  FileText,
} from "lucide-react";

const Cooperatives = () => {
  const [activeTab, setActiveTab] = useState("membres");

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("fr-SN", {
      style: "decimal",
      minimumFractionDigits: 0,
    }).format(amount) + " XOF";
  };

  const getRoleBadgeColor = (role: string) => {
    const colors: Record<string, string> = {
      president: "bg-amber-100 text-amber-800",
      tresorier: "bg-emerald-100 text-emerald-800",
      secretaire: "bg-blue-100 text-blue-800",
      membre: "bg-gray-100 text-gray-800",
    };
    return colors[role] || colors.membre;
  };

  const getPurchaseIcon = (category: string) => {
    const icons: Record<string, React.ReactNode> = {
      carburant: <Fuel className="h-4 w-4 text-amber-500" />,
      glace: <Snowflake className="h-4 w-4 text-cyan-500" />,
      materiel: <Package className="h-4 w-4 text-primary" />,
      filets: <Package className="h-4 w-4 text-emerald-500" />,
    };
    return icons[category] || <Package className="h-4 w-4" />;
  };

  const getFundStatusBadge = (status: string) => {
    const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline"; icon: React.ReactNode }> = {
      rembourse: { label: "Remboursé", variant: "outline", icon: <CheckCircle className="h-3 w-3" /> },
      en_cours: { label: "En cours", variant: "default", icon: <Clock className="h-3 w-3" /> },
      approuve: { label: "Approuvé", variant: "secondary", icon: <CheckCircle className="h-3 w-3" /> },
      refuse: { label: "Refusé", variant: "destructive", icon: <AlertCircle className="h-3 w-3" /> },
    };
    const config = statusConfig[status] || { label: status, variant: "default", icon: null };
    return (
      <Badge variant={config.variant} className="gap-1">
        {config.icon}
        {config.label}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-white">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Gestion des Coopératives et GIE</h1>
              <p className="mt-1 text-muted-foreground">
                Interface collaborative pour la gestion des membres et la mutualisation des ressources
              </p>
            </div>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nouvelle action
            </Button>
          </div>

          {/* Cooperative Info Card */}
          <Card className="mb-8 border-l-4 border-l-primary">
            <CardContent className="p-6">
              <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div>
                  <Badge className="mb-2">{cooperativeInfo.type}</Badge>
                  <h2 className="text-2xl font-bold">{cooperativeInfo.name}</h2>
                  <p className="text-muted-foreground">{cooperativeInfo.location}</p>
                  <p className="mt-1 text-sm">
                    Président: <span className="font-medium">{cooperativeInfo.president}</span> • 
                    Créée le {new Date(cooperativeInfo.createdAt).toLocaleDateString("fr-FR")}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-primary">{cooperativeInfo.members}</p>
                    <p className="text-sm text-muted-foreground">Membres actifs</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-emerald-600">{formatCurrency(cooperativeInfo.balance)}</p>
                    <p className="text-sm text-muted-foreground">Solde caisse</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold">{formatCurrency(cooperativeInfo.monthlyContribution)}</p>
                    <p className="text-sm text-muted-foreground">Cotisation/mois</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats Cards */}
          <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="flex items-center gap-4 p-6">
                <div className="rounded-full bg-primary/10 p-3">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{members.length}</p>
                  <p className="text-sm text-muted-foreground">Membres inscrits</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-4 p-6">
                <div className="rounded-full bg-emerald-100 p-3">
                  <Wallet className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{formatCurrency(cooperativeInfo.balance)}</p>
                  <p className="text-sm text-muted-foreground">Fonds disponibles</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-4 p-6">
                <div className="rounded-full bg-amber-100 p-3">
                  <ShoppingCart className="h-6 w-6 text-amber-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{groupPurchases.length}</p>
                  <p className="text-sm text-muted-foreground">Achats groupés</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-4 p-6">
                <div className="rounded-full bg-rose-100 p-3">
                  <HandHeart className="h-6 w-6 text-rose-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{solidarityFunds.filter(f => f.status === "en_cours").length}</p>
                  <p className="text-sm text-muted-foreground">Prêts en cours</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs Content */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6 grid w-full grid-cols-3 lg:w-auto lg:inline-grid">
              <TabsTrigger value="membres">
                <Users className="mr-2 h-4 w-4" />
                Membres
              </TabsTrigger>
              <TabsTrigger value="achats">
                <ShoppingCart className="mr-2 h-4 w-4" />
                Achats groupés
              </TabsTrigger>
              <TabsTrigger value="solidarite">
                <HandHeart className="mr-2 h-4 w-4" />
                Fonds solidarité
              </TabsTrigger>
            </TabsList>

            {/* Members Tab */}
            <TabsContent value="membres">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Liste des membres</CardTitle>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input placeholder="Rechercher..." className="pl-9 w-64" />
                    </div>
                    <Button size="sm">
                      <Plus className="mr-2 h-4 w-4" />
                      Ajouter
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Membre</TableHead>
                        <TableHead>Rôle</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Cotisations</TableHead>
                        <TableHead>Prêts reçus</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {members.map((member) => (
                        <TableRow key={member.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
                                {member.name.split(" ").map(n => n[0]).join("")}
                              </div>
                              <div>
                                <p className="font-medium">{member.name}</p>
                                <p className="text-xs text-muted-foreground">
                                  Depuis {new Date(member.joinedAt).toLocaleDateString("fr-FR")}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={getRoleBadgeColor(member.role)}>
                              {roleLabels[member.role]}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1 text-sm">
                              <Phone className="h-3 w-3" />
                              {member.phone}
                            </div>
                          </TableCell>
                          <TableCell className="font-medium text-emerald-600">
                            {formatCurrency(member.contributions)}
                          </TableCell>
                          <TableCell>
                            {member.loansReceived > 0 ? (
                              <span className="text-amber-600">{formatCurrency(member.loansReceived)}</span>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Button size="icon" variant="ghost">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Group Purchases Tab */}
            <TabsContent value="achats">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Achats mutualisés</CardTitle>
                  <Button size="sm">
                    <Plus className="mr-2 h-4 w-4" />
                    Nouvel achat groupé
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {groupPurchases.map((purchase) => (
                      <Card key={purchase.id} className="border-l-4 border-l-primary">
                        <CardContent className="p-4">
                          <div className="mb-3 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {getPurchaseIcon(purchase.category)}
                              <span className="font-medium">{purchase.item}</span>
                            </div>
                            <Badge variant={
                              purchase.status === "livre" ? "outline" :
                              purchase.status === "commande" ? "default" : "secondary"
                            }>
                              {purchase.status === "livre" ? "Livré" :
                               purchase.status === "commande" ? "Commandé" : "Planifié"}
                            </Badge>
                          </div>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Quantité:</span>
                              <span>{purchase.quantity} {purchase.unit}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Total:</span>
                              <span className="font-semibold">{formatCurrency(purchase.totalPrice)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Participants:</span>
                              <span>{purchase.participants} membres</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Par membre:</span>
                              <span className="text-primary">{formatCurrency(purchase.totalPrice / purchase.participants)}</span>
                            </div>
                          </div>
                          <p className="mt-3 text-xs text-muted-foreground">
                            <Calendar className="inline h-3 w-3 mr-1" />
                            {new Date(purchase.date).toLocaleDateString("fr-FR")} • {purchase.supplier}
                          </p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Solidarity Fund Tab */}
            <TabsContent value="solidarite">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Fonds de solidarité et micro-crédits</CardTitle>
                  <Button size="sm">
                    <Plus className="mr-2 h-4 w-4" />
                    Nouvelle demande
                  </Button>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Type</TableHead>
                        <TableHead>Bénéficiaire</TableHead>
                        <TableHead>Montant</TableHead>
                        <TableHead>Motif</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Statut</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {solidarityFunds.map((fund) => (
                        <TableRow key={fund.id}>
                          <TableCell>
                            <Badge variant={fund.type === "pret" ? "default" : "secondary"}>
                              {fund.type === "pret" ? "Prêt" : fund.type === "aide" ? "Aide" : "Cotisation"}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-medium">{fund.member}</TableCell>
                          <TableCell className="font-semibold">{formatCurrency(fund.amount)}</TableCell>
                          <TableCell>{fund.reason}</TableCell>
                          <TableCell>{new Date(fund.date).toLocaleDateString("fr-FR")}</TableCell>
                          <TableCell>{getFundStatusBadge(fund.status)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
    </div>
  );
};

export default Cooperatives;
