import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  Thermometer, Truck, MapPin, AlertTriangle, CheckCircle, Clock,
  Route, Gauge, Battery, Wifi, Package, BarChart3, RefreshCw,
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar,
} from "recharts";

interface IoTSensor {
  id: string;
  vehicleId: string;
  temperature: number;
  humidity: number;
  batteryLevel: number;
  signalStrength: number;
  lastUpdate: string;
  status: "normal" | "warning" | "critical";
}

const vehicles = [
  { id: "V1", plate: "DK-2044-AA", driver: "Mamadou Diop", type: "Frigorifique 8T", status: "en_route" as const, fuel: 72, position: "Dakar → Saint-Louis", eta: "14:30", cargo: "Thon congelé" },
  { id: "V2", plate: "SL-8921-X", driver: "Ibrahima Sall", type: "Isotherme 5T", status: "chargement" as const, fuel: 85, position: "Port Mbour", eta: "—", cargo: "Poisson frais" },
  { id: "V3", plate: "DK-7711-BC", driver: "Ousmane Wade", type: "Frigorifique 12T", status: "en_route" as const, fuel: 45, position: "Thiès → Ziguinchor", eta: "18:00", cargo: "Filets congelés" },
  { id: "V4", plate: "DK-102-LM", driver: "Cheikh Ndiaye", type: "Conteneur 20ft", status: "livraison" as const, fuel: 30, position: "Port Dakar", eta: "16:00", cargo: "Export crevettes" },
  { id: "V5", plate: "MB-456-XY", driver: "Abdou Sarr", type: "Isotherme 3T", status: "maintenance" as const, fuel: 100, position: "Garage Pikine", eta: "—", cargo: "—" },
];

const sensors: IoTSensor[] = [
  { id: "S1", vehicleId: "V1", temperature: -22.4, humidity: 45, batteryLevel: 92, signalStrength: 85, lastUpdate: "Il y a 30s", status: "normal" },
  { id: "S2", vehicleId: "V2", temperature: 5.8, humidity: 78, batteryLevel: 67, signalStrength: 72, lastUpdate: "Il y a 1min", status: "warning" },
  { id: "S3", vehicleId: "V3", temperature: -18.1, humidity: 42, batteryLevel: 88, signalStrength: 90, lastUpdate: "Il y a 15s", status: "normal" },
  { id: "S4", vehicleId: "V4", temperature: -25.0, humidity: 38, batteryLevel: 95, signalStrength: 65, lastUpdate: "Il y a 2min", status: "normal" },
  { id: "S5", vehicleId: "V5", temperature: 22.0, humidity: 60, batteryLevel: 100, signalStrength: 95, lastUpdate: "Il y a 5min", status: "critical" },
];

const tempHistory = [
  { time: "08:00", v1: -22.0, v2: 4.2, v3: -18.5, seuil: -18 },
  { time: "09:00", v1: -22.2, v2: 4.8, v3: -18.2, seuil: -18 },
  { time: "10:00", v1: -22.1, v2: 5.1, v3: -18.0, seuil: -18 },
  { time: "11:00", v1: -22.4, v2: 5.5, v3: -17.8, seuil: -18 },
  { time: "12:00", v1: -22.3, v2: 5.8, v3: -18.1, seuil: -18 },
  { time: "13:00", v1: -22.4, v2: 5.8, v3: -18.1, seuil: -18 },
];

const routeOptimization = [
  { route: "Dakar → Saint-Louis", distance: 265, dureeStd: "4h30", dureeOpt: "3h45", economie: "18%", co2: "-12kg" },
  { route: "Mbour → Dakar", distance: 83, dureeStd: "2h00", dureeOpt: "1h30", economie: "22%", co2: "-5kg" },
  { route: "Thiès → Ziguinchor", distance: 420, dureeStd: "7h00", dureeOpt: "5h45", economie: "15%", co2: "-25kg" },
  { route: "Dakar → Tambacounda", distance: 465, dureeStd: "6h30", dureeOpt: "5h15", economie: "20%", co2: "-28kg" },
];

const deliveryStats = [
  { jour: "Lun", livrees: 24, retard: 2 },
  { jour: "Mar", livrees: 28, retard: 1 },
  { jour: "Mer", livrees: 22, retard: 3 },
  { jour: "Jeu", livrees: 30, retard: 0 },
  { jour: "Ven", livrees: 35, retard: 2 },
  { jour: "Sam", livrees: 18, retard: 1 },
];

const statusColor = { en_route: "default", chargement: "secondary", livraison: "default", maintenance: "destructive" } as const;
const statusLabel = { en_route: "En route", chargement: "Chargement", livraison: "Livraison", maintenance: "Maintenance" };
const sensorColor = { normal: "text-emerald-500", warning: "text-amber-500", critical: "text-destructive" };

export default function TMS() {
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setRefreshKey((k) => k + 1), 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Truck className="h-6 w-6 text-primary" /> TMS & Chaîne du Froid
          </h1>
          <p className="text-sm text-muted-foreground">Transport Management System IoT</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setRefreshKey((k) => k + 1)}>
          <RefreshCw className="h-4 w-4 mr-1" /> Actualiser
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Véhicules actifs", value: "4/5", icon: Truck },
          { label: "Alertes température", value: "2", icon: Thermometer },
          { label: "Livraisons aujourd'hui", value: "35", icon: Package },
          { label: "Optimisation route", value: "-19%", icon: Route },
        ].map((kpi) => (
          <Card key={kpi.label}>
            <CardContent className="p-4 flex items-center gap-3">
              <kpi.icon className="h-8 w-8 text-primary" />
              <div>
                <p className="text-xl font-bold text-foreground">{kpi.value}</p>
                <p className="text-xs text-muted-foreground">{kpi.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="flotte">
        <TabsList className="grid grid-cols-4 w-full">
          <TabsTrigger value="flotte">Flotte</TabsTrigger>
          <TabsTrigger value="iot">Capteurs IoT</TabsTrigger>
          <TabsTrigger value="routes">Routes</TabsTrigger>
          <TabsTrigger value="stats">Statistiques</TabsTrigger>
        </TabsList>

        <TabsContent value="flotte" className="space-y-3">
          {vehicles.map((v) => (
            <Card key={v.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-foreground">{v.plate}</span>
                    <Badge variant={statusColor[v.status]} className="text-[10px]">{statusLabel[v.status]}</Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">ETA: {v.eta}</span>
                </div>
                <p className="text-xs text-muted-foreground">{v.driver} · {v.type}</p>
                <div className="flex items-center gap-2 mt-2">
                  <MapPin className="h-3 w-3 text-primary" />
                  <span className="text-xs text-foreground">{v.position}</span>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <Gauge className="h-3 w-3 text-muted-foreground" />
                  <Progress value={v.fuel} className="h-1.5 flex-1" />
                  <span className="text-[10px] text-muted-foreground">{v.fuel}%</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="iot" className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-sm">Historique températures</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={tempHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="v1" stroke="hsl(199, 89%, 48%)" name="V1" strokeWidth={2} />
                  <Line type="monotone" dataKey="v2" stroke="hsl(16, 85%, 60%)" name="V2" strokeWidth={2} />
                  <Line type="monotone" dataKey="v3" stroke="hsl(173, 80%, 40%)" name="V3" strokeWidth={2} />
                  <Line type="monotone" dataKey="seuil" stroke="hsl(0, 84%, 60%)" name="Seuil" strokeDasharray="5 5" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <div className="grid gap-3">
            {sensors.map((s) => {
              const vehicle = vehicles.find((v) => v.id === s.vehicleId);
              return (
                <Card key={s.id} className={s.status === "critical" ? "border-destructive" : s.status === "warning" ? "border-amber-400" : ""}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-foreground">{vehicle?.plate}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className={`text-sm font-mono ${sensorColor[s.status]}`}>
                          <Thermometer className="h-3 w-3 inline mr-1" />{s.temperature}°C
                        </span>
                        <span className="text-xs text-muted-foreground">💧{s.humidity}%</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-center">
                        <Battery className="h-4 w-4 mx-auto text-muted-foreground" />
                        <span className="text-[10px]">{s.batteryLevel}%</span>
                      </div>
                      <div className="text-center">
                        <Wifi className="h-4 w-4 mx-auto text-muted-foreground" />
                        <span className="text-[10px]">{s.signalStrength}%</span>
                      </div>
                      {s.status !== "normal" && <AlertTriangle className="h-5 w-5 text-destructive" />}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="routes" className="space-y-3">
          {routeOptimization.map((r) => (
            <Card key={r.route}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-foreground">{r.route}</span>
                  <Badge className="text-[10px]">{r.economie} économisé</Badge>
                </div>
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  <div><p className="font-medium text-foreground">{r.distance} km</p><p className="text-muted-foreground">Distance</p></div>
                  <div><p className="font-medium text-foreground line-through text-muted-foreground">{r.dureeStd}</p><p className="text-muted-foreground">Standard</p></div>
                  <div><p className="font-medium text-primary">{r.dureeOpt}</p><p className="text-muted-foreground">Optimisé</p></div>
                  <div><p className="font-medium text-emerald-600">{r.co2}</p><p className="text-muted-foreground">CO₂</p></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="stats">
          <Card>
            <CardHeader><CardTitle className="text-sm">Livraisons cette semaine</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={deliveryStats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="jour" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="livrees" fill="hsl(199, 89%, 48%)" name="Livrées" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="retard" fill="hsl(16, 85%, 60%)" name="En retard" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
