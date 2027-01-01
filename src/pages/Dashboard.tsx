import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Fish,
  TrendingUp,
  Calendar,
  FileText,
  Plus,
  Download,
  ChevronRight,
  Anchor,
  Clock,
  DollarSign,
  BarChart3,
  Ship,
  MapPin,
  AlertCircle,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const revenueData = [
  { month: "Jan", revenue: 450000, catches: 320 },
  { month: "Fév", revenue: 520000, catches: 380 },
  { month: "Mar", revenue: 680000, catches: 450 },
  { month: "Avr", revenue: 590000, catches: 410 },
  { month: "Mai", revenue: 720000, catches: 520 },
  { month: "Juin", revenue: 850000, catches: 580 },
];

const speciesData = [
  { name: "Thon", value: 35, color: "#3B82F6" },
  { name: "Mérou", value: 25, color: "#10B981" },
  { name: "Dorade", value: 20, color: "#F59E0B" },
  { name: "Crevettes", value: 15, color: "#EF4444" },
  { name: "Autres", value: 5, color: "#6B7280" },
];

const recentCaptures = [
  { id: "1", species: "Thon Albacore", quantity: 45, unit: "kg", date: "Aujourd'hui", status: "vendu", price: 185500 },
  { id: "2", species: "Mérou Bronze", quantity: 28, unit: "kg", date: "Hier", status: "en_vente", price: 0 },
  { id: "3", species: "Crevettes Roses", quantity: 15, unit: "kg", date: "Il y a 2 jours", status: "vendu", price: 112000 },
  { id: "4", species: "Dorade Royale", quantity: 32, unit: "kg", date: "Il y a 3 jours", status: "vendu", price: 96000 },
];

const declarations = [
  { id: "1", type: "Sortie en mer", date: "28/01/2026", status: "validée", zone: "Dakar Nord" },
  { id: "2", type: "Déclaration de capture", date: "27/01/2026", status: "en_attente", zone: "Cap-Vert" },
  { id: "3", type: "Sortie en mer", date: "25/01/2026", status: "validée", zone: "Joal" },
];

export default function Dashboard() {
  const [period, setPeriod] = useState<"week" | "month" | "year">("month");

  const totalRevenue = revenueData.reduce((sum, d) => sum + d.revenue, 0);
  const totalCatches = revenueData.reduce((sum, d) => sum + d.catches, 0);

  return (
    <div className="min-h-screen bg-background">
        <div className="container mx-auto max-w-7xl px-4 py-6">
          {/* Header */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground lg:text-3xl">
                Tableau de Bord Pêcheur
              </h1>
              <p className="mt-1 text-muted-foreground">
                Bienvenue, Moussa Diop • Pirogue "Le Teranga II"
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="gap-2">
                <Download className="h-4 w-4" />
                Exporter
              </Button>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Nouvelle Capture
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <DollarSign className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Revenus ce mois</p>
                  <p className="text-2xl font-bold text-foreground">850.000 <span className="text-sm font-normal">FCFA</span></p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1 text-sm text-success">
                <TrendingUp className="h-4 w-4" />
                <span>+18% vs mois dernier</span>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10">
                  <Fish className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Captures ce mois</p>
                  <p className="text-2xl font-bold text-foreground">580 <span className="text-sm font-normal">kg</span></p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1 text-sm text-success">
                <TrendingUp className="h-4 w-4" />
                <span>+12% vs mois dernier</span>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-success/10">
                  <Ship className="h-6 w-6 text-success" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Sorties ce mois</p>
                  <p className="text-2xl font-bold text-foreground">18 <span className="text-sm font-normal">sorties</span></p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>Moy. 8h par sortie</span>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-coral/10">
                  <FileText className="h-6 w-6 text-coral" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Déclarations</p>
                  <p className="text-2xl font-bold text-foreground">24 <span className="text-sm font-normal">ce mois</span></p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1 text-sm text-coral">
                <AlertCircle className="h-4 w-4" />
                <span>1 en attente</span>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Revenue Chart */}
            <div className="lg:col-span-2 rounded-xl border border-border bg-card p-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-semibold text-foreground">Évolution des Revenus</h3>
                <div className="flex gap-1 rounded-lg bg-muted p-1">
                  {(["week", "month", "year"] as const).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPeriod(p)}
                      className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                        period === p
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {p === "week" ? "Semaine" : p === "month" ? "Mois" : "Année"}
                    </button>
                  ))}
                </div>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(v) => `${v / 1000}k`} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                      formatter={(value: number) => [`${value.toLocaleString()} FCFA`, "Revenus"]}
                    />
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      stroke="hsl(var(--primary))"
                      strokeWidth={3}
                      dot={{ fill: "hsl(var(--primary))", strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Species Distribution */}
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="mb-4 font-semibold text-foreground">Répartition par Espèce</h3>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={speciesData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {speciesData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => [`${value}%`, "Part"]} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {speciesData.map((species) => (
                  <div key={species.name} className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: species.color }} />
                    <span className="text-xs text-muted-foreground">{species.name} ({species.value}%)</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            {/* Recent Captures */}
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-semibold text-foreground">Captures Récentes</h3>
                <Button variant="ghost" size="sm" className="text-primary">
                  Voir tout <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
              <div className="space-y-3">
                {recentCaptures.map((capture) => (
                  <div
                    key={capture.id}
                    className="flex items-center justify-between rounded-lg border border-border p-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <Fish className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{capture.species}</p>
                        <p className="text-xs text-muted-foreground">
                          {capture.quantity} {capture.unit} • {capture.date}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      {capture.status === "vendu" ? (
                        <p className="font-semibold text-success">{capture.price.toLocaleString()} FCFA</p>
                      ) : (
                        <Badge variant="secondary">En vente</Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Declarations */}
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-semibold text-foreground">Mes Déclarations</h3>
                <Button variant="ghost" size="sm" className="text-primary">
                  Nouvelle <Plus className="ml-1 h-4 w-4" />
                </Button>
              </div>
              <div className="space-y-3">
                {declarations.map((declaration) => (
                  <div
                    key={declaration.id}
                    className="flex items-center justify-between rounded-lg border border-border p-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{declaration.type}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          {declaration.date}
                          <MapPin className="h-3 w-3 ml-1" />
                          {declaration.zone}
                        </div>
                      </div>
                    </div>
                    <Badge
                      variant={declaration.status === "validée" ? "default" : "secondary"}
                      className={declaration.status === "validée" ? "bg-success" : "bg-coral text-white"}
                    >
                      {declaration.status === "validée" ? "Validée" : "En attente"}
                    </Badge>
                  </div>
                ))}
              </div>
              <Button variant="outline" className="mt-4 w-full">
                Voir toutes les déclarations
              </Button>
            </div>
          </div>
        </div>
    </div>
  );
}
