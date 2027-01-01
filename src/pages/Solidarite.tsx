import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Heart, MapPin, Wrench, CheckCircle2, AlertCircle, MessageSquare, Send, Package
} from "lucide-react";
import {
  impactStats, locationFilters, categoryFilters, donItems, entraideRequests
} from "@/data/solidarite";

export default function Solidarite() {
  const [activeLocation, setActiveLocation] = useState("Tous les Quais");
  const [activeCategory, setActiveCategory] = useState("Tout le matériel");

  const conditionLabel = (c: string) => {
    switch (c) {
      case "bon": return { text: "Très bon état", color: "text-emerald-600", icon: <CheckCircle2 className="h-3 w-3" /> };
      case "correct": return { text: "État correct", color: "text-emerald-600", icon: <CheckCircle2 className="h-3 w-3" /> };
      case "a_reparer": return { text: "À réparer", color: "text-amber-600", icon: <Wrench className="h-3 w-3" /> };
      default: return { text: c, color: "", icon: null };
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="p-6 space-y-6">
        {/* Hero */}
        <div className="rounded-2xl bg-gradient-to-r from-primary/10 to-primary/5 p-8">
          <Badge className="bg-primary/20 text-primary mb-3">COMMUNAUTÉ MARITIME DU SÉNÉGAL</Badge>
          <h1 className="text-2xl md:text-3xl font-bold">Solidarité en mer, prospérité à terre.</h1>
          <p className="text-muted-foreground mt-2 max-w-xl">
            Échangez, donnez et réparez votre matériel pour une pêche durable et solidaire entre les quais de Saint-Louis, Kayar et Joal.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          {locationFilters.map(loc => (
            <Button
              key={loc}
              size="sm"
              variant={activeLocation === loc ? "default" : "outline"}
              onClick={() => setActiveLocation(loc)}
              className="rounded-full"
            >
              {activeLocation === loc && <MapPin className="h-3 w-3 mr-1" />}
              {loc}
            </Button>
          ))}
        </div>

        <Tabs value={activeCategory} onValueChange={setActiveCategory}>
          <TabsList className="bg-transparent border-b rounded-none p-0 h-auto">
            {categoryFilters.map(c => (
              <TabsTrigger key={c} value={c} className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent text-sm">
                {c}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Items grid */}
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
            {donItems.map(item => {
              const cond = conditionLabel(item.condition);
              return (
                <Card key={item.id} className="border border-border overflow-hidden">
                  <div className="h-40 bg-muted relative">
                    <Badge className={`absolute top-3 right-3 ${item.price === "gratuit" ? "bg-emerald-500" : "bg-primary"}`}>
                      {item.price === "gratuit" ? "GRATUIT" : "PRIX SOLIDAIRE"}
                    </Badge>
                    <div className="absolute bottom-2 left-2">
                      <Badge variant="secondary" className="text-xs">{item.location}</Badge>
                    </div>
                    <div className="h-full flex items-center justify-center">
                      <Package className="h-12 w-12 text-muted-foreground/30" />
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-bold">{item.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                    <div className="flex items-center justify-between mt-3">
                      <span className={`flex items-center gap-1 text-xs ${cond.color}`}>{cond.icon} {cond.text}</span>
                      <Button size="sm" variant="outline" className="text-primary border-primary">
                        {item.condition === "a_reparer" ? "Contacter" : item.price === "gratuit" ? "Prendre" : "Réserver"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Impact */}
            <Card className="bg-primary text-primary-foreground border-0">
              <CardContent className="p-5">
                <p className="text-xs font-semibold uppercase tracking-wide opacity-80">Notre Impact Ce Mois-Ci</p>
                <div className="flex gap-6 mt-3">
                  <div>
                    <p className="text-3xl font-bold">{impactStats.objetsDonnes}</p>
                    <p className="text-xs uppercase opacity-80">Objets Donnés</p>
                  </div>
                  <div>
                    <p className="text-3xl font-bold">{impactStats.moteursRepares}</p>
                    <p className="text-xs uppercase opacity-80">Moteurs Réparés</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Entraide */}
            <Card className="border border-border">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Espace Entraide</CardTitle>
                  <Heart className="h-5 w-5 text-primary" />
                </div>
                <p className="text-sm text-muted-foreground">Un besoin spécifique ? Demandez à la communauté.</p>
              </CardHeader>
              <CardContent className="space-y-3">
                {entraideRequests.map(req => (
                  <div key={req.id} className="p-3 rounded-lg border border-border">
                    <div className="flex items-center justify-between">
                      <Badge variant={req.type === "urgent" ? "destructive" : "secondary"} className="text-[10px]">
                        {req.type.toUpperCase()}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{req.timeAgo}</span>
                    </div>
                    <p className="text-sm font-semibold mt-1">{req.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">{req.description}</p>
                  </div>
                ))}
                <Button className="w-full"><Send className="h-4 w-4 mr-2" />Publier une demande</Button>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="flex justify-center">
          <Button variant="outline" className="px-8">⌄ Voir plus d'annonces</Button>
        </div>
      </div>
    </div>
  );
}
