import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import {
  Snowflake,
  Fuel,
  Sun,
  AlertTriangle,
  Download,
  Truck,
  Search,
  Wallet,
  Banknote,
  Clock,
  ShoppingCart,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  resourceStocks,
  dailyConsumption,
  recentSales,
  currentResupply,
  nextIceDelivery,
  quaiInfo,
} from "@/data/ressources-quai";

export default function RessourcesQuai() {
  const getResourceIcon = (icon: string) => {
    switch (icon) {
      case "snowflake":
        return <Snowflake className="h-5 w-5 text-blue-500" />;
      case "fuel":
        return <Fuel className="h-5 w-5 text-amber-500" />;
      case "sun":
        return <Sun className="h-5 w-5 text-orange-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-7xl px-4 py-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Gestion des Ressources
            </h1>
            <p className="mt-1 text-muted-foreground">
              Surveillance intelligente de l'autonomie du quai en temps réel.
            </p>
          </div>
          <div className="flex gap-3">
            <Badge variant="outline" className="gap-2 border-green-500 text-green-600">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              SYSTÈME CONNECTÉ
            </Badge>
            <Button variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              Rapport Hebdo
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-4">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Resource Cards */}
            <div className="grid gap-4 sm:grid-cols-3">
              {resourceStocks.map((resource) => (
                <Card key={resource.id} className="bg-white">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">{resource.name}</p>
                        <p className="mt-2 text-3xl font-bold">
                          {resource.value}{resource.unit}
                        </p>
                        {resource.criticalThreshold && (
                          <p className="mt-1 text-xs text-red-500">{resource.criticalThreshold}</p>
                        )}
                        {resource.alert && (
                          <div className="mt-1 flex items-center gap-1 text-xs text-red-500">
                            <AlertTriangle className="h-3 w-3" />
                            Alerte Stock Faible
                          </div>
                        )}
                        {resource.name === "Autonomie Solaire" && (
                          <p className="mt-1 text-xs text-green-600">Charge optimale</p>
                        )}
                      </div>
                      {getResourceIcon(resource.icon)}
                    </div>
                    <div className="mt-4 flex items-center gap-2">
                      <Progress
                        value={resource.percentage}
                        className={`h-1.5 flex-1 ${resource.alert ? "[&>div]:bg-red-500" : resource.percentage > 80 ? "[&>div]:bg-green-500" : ""}`}
                      />
                      <span className="text-sm text-muted-foreground">{resource.percentage}%</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Daily Consumption Chart */}
            <Card className="bg-white">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Consommation Journalière</CardTitle>
                <Button variant="ghost" size="sm">
                  Dernières 24h ▼
                </Button>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={dailyConsumption}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="hour" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="glace" name="Glace" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="carburant" name="Carburant" fill="hsl(38 92% 50%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Recent Sales */}
            <Card className="bg-white">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Journal des Ventes Récentes</CardTitle>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Chercher Pêcheur ID..."
                    className="w-64 pl-9"
                  />
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b text-left text-sm text-muted-foreground">
                        <th className="pb-3 font-medium">Heure</th>
                        <th className="pb-3 font-medium">Pêcheur / Pirogue</th>
                        <th className="pb-3 font-medium">Ressource</th>
                        <th className="pb-3 font-medium">Quantité</th>
                        <th className="pb-3 font-medium">Montant</th>
                        <th className="pb-3 font-medium">Paiement</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentSales.map((sale) => (
                        <tr key={sale.id} className="border-b last:border-0">
                          <td className="py-4 text-primary font-medium">{sale.time}</td>
                          <td className="py-4">
                            {sale.fisher} (ID: {sale.fisherId})
                          </td>
                          <td className="py-4">
                            <div className="flex items-center gap-2">
                              <span
                                className={`h-2 w-2 rounded-full ${
                                  sale.resource === "Glace" ? "bg-primary" : "bg-amber-500"
                                }`}
                              />
                              {sale.resource}
                            </div>
                          </td>
                          <td className="py-4">{sale.quantity}</td>
                          <td className="py-4 font-semibold">
                            {sale.amount.toLocaleString()} FCFA
                          </td>
                          <td className="py-4">
                            <Badge
                              variant={sale.paymentMethod === "digital" ? "default" : "outline"}
                              className={sale.paymentMethod === "digital" ? "bg-green-100 text-green-700" : ""}
                            >
                              {sale.paymentMethod === "digital" ? (
                                <span className="flex items-center gap-1">
                                  <Wallet className="h-3 w-3" />
                                  PORTEFEUILLE NUMÉRIQUE
                                </span>
                              ) : (
                                <span className="flex items-center gap-1">
                                  <Banknote className="h-3 w-3" />
                                  ESPÈCES
                                </span>
                              )}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Resupply Card */}
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="text-lg">Réapprovisionnement</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg bg-muted/50 p-4">
                  <div className="flex items-center gap-3">
                    <Truck className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-semibold">Commande Automatique</p>
                      <p className="text-sm text-muted-foreground">
                        Déclenchée par seuil critique ({currentResupply.type})
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex flex-col items-center">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500 text-xs font-bold text-white">
                          1
                        </div>
                        <span className="mt-1 text-xs text-green-600">CONFIRMÉ</span>
                      </div>
                      <div className="h-px w-8 bg-muted-foreground/30" />
                      <div className="flex flex-col items-center">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                          2
                        </div>
                        <span className="mt-1 text-xs text-primary">EN ROUTE</span>
                      </div>
                      <div className="h-px w-8 bg-muted-foreground/30" />
                      <div className="flex flex-col items-center">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-xs font-bold text-muted-foreground">
                          3
                        </div>
                        <span className="mt-1 text-xs text-muted-foreground">REÇU</span>
                      </div>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground">
                    Livraison estimée : {currentResupply.eta}
                  </p>
                </div>

                <div className="flex items-center justify-between rounded-lg border p-4">
                  <div className="flex items-center gap-3">
                    <Snowflake className="h-5 w-5 text-blue-500" />
                    <div>
                      <p className="font-semibold">Prochaine Glace</p>
                      <p className="text-sm text-muted-foreground">
                        Prévu : {nextIceDelivery.scheduled}
                      </p>
                    </div>
                  </div>
                  <Button variant="link" className="text-primary">
                    Modifier
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Button size="lg" className="w-full gap-2">
              <ShoppingCart className="h-5 w-5" />
              Nouvelle Vente
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
