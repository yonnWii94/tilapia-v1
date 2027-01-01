import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { PaymentModal } from "@/components/payment/PaymentModal";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { toast } from "sonner";
import {
  Handshake, MapPin, Star, Clock, CheckCircle, Search,
  Users, Zap, MessageSquare, Phone, Navigation, Shield, Award, CreditCard, Eye, LocateFixed,
} from "lucide-react";


const demandes = [
  { id: 1, type: "Réparation moteur", demandeur: "Moussa Diop", region: "Dakar", urgence: "haute", statut: "en_attente", date: "22/03/2024", budget: "150 000 FCFA" },
  { id: 2, type: "Formation filets", demandeur: "Coopérative Guet Ndar", region: "Saint-Louis", urgence: "normale", statut: "matchée", date: "21/03/2024", budget: "250 000 FCFA" },
  { id: 3, type: "Transport frigorifique", demandeur: "Aminata Sow", region: "Mbour", urgence: "haute", statut: "en_cours", date: "20/03/2024", budget: "500 000 FCFA" },
  { id: 4, type: "Soudure pirogue", demandeur: "Ousmane Wade", region: "Ziguinchor", urgence: "normale", statut: "terminée", date: "18/03/2024", budget: "80 000 FCFA" },
  { id: 5, type: "Analyse qualité", demandeur: "Export Maritime SA", region: "Dakar", urgence: "haute", statut: "en_attente", date: "22/03/2024", budget: "200 000 FCFA" },
];

const prestataires = [
  { id: 1, nom: "Atelier Mécanique Ndar", specialite: "Moteurs hors-bord", region: "Saint-Louis", note: 4.8, missions: 156, disponible: true, verifie: true },
  { id: 2, nom: "TransFroid Sénégal", specialite: "Transport frigorifique", region: "Dakar", note: 4.5, missions: 89, disponible: true, verifie: true },
  { id: 3, nom: "Formation Pêche Pro", specialite: "Formation technique", region: "Mbour", note: 4.9, missions: 234, disponible: false, verifie: true },
  { id: 4, nom: "Soudure Maritime Diola", specialite: "Réparation pirogues", region: "Ziguinchor", note: 4.3, missions: 67, disponible: true, verifie: false },
  { id: 5, nom: "Labo Qualité Océan", specialite: "Contrôle sanitaire", region: "Dakar", note: 4.7, missions: 312, disponible: true, verifie: true },
];

const missions = [
  { id: 1, service: "Transport frigorifique", client: "Aminata Sow", prestataire: "TransFroid Sénégal", progression: 65, debut: "20/03", fin: "23/03", montant: "500 000 FCFA" },
  { id: 2, service: "Formation filets", client: "Coopérative Guet Ndar", prestataire: "Formation Pêche Pro", progression: 30, debut: "21/03", fin: "28/03", montant: "250 000 FCFA" },
  { id: 3, service: "Soudure pirogue", client: "Ousmane Wade", prestataire: "Soudure Maritime Diola", progression: 100, debut: "18/03", fin: "19/03", montant: "80 000 FCFA" },
];

const urgenceColor = { haute: "destructive", normale: "secondary" } as const;
const statutColor = { en_attente: "secondary", matchée: "default", en_cours: "default", terminée: "default" } as const;

const regionCoords: Record<string, [number, number]> = {
  "Dakar": [14.72, -17.46],
  "Saint-Louis": [16.02, -16.49],
  "Mbour": [14.42, -16.97],
  "Ziguinchor": [12.57, -16.27],
  "Joal": [14.17, -16.83],
};

type DemandeType = typeof demandes[number];
type PrestataireType = typeof prestataires[number];

export default function ServiceHub() {
  const [search, setSearch] = useState("");
  const [showPay, setShowPay] = useState(false);
  const [payAmount, setPayAmount] = useState(0);
  const [payDesc, setPayDesc] = useState("");
  const [detailDem, setDetailDem] = useState<DemandeType | null>(null);
  const [detailPres, setDetailPres] = useState<PrestataireType | null>(null);
  const [myPos, setMyPos] = useState<[number, number] | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInst = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInst.current) return;
    const m = L.map(mapRef.current, { center: [14.5, -16.5], zoom: 7 });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OSM" }).addTo(m);
    layerRef.current = L.layerGroup().addTo(m);
    mapInst.current = m;
    return () => { m.remove(); mapInst.current = null; };
  }, []);

  useEffect(() => {
    if (!layerRef.current) return;
    layerRef.current.clearLayers();
    demandes.forEach((d) => {
      const c = regionCoords[d.region]; if (!c) return;
      const color = d.urgence === "haute" ? "#dc2626" : "#0ea5e9";
      const mk = L.circleMarker(c, { radius: 10, color, fillColor: color, fillOpacity: 0.6 }).addTo(layerRef.current!);
      mk.bindPopup(`<b>${d.type}</b><br/>${d.demandeur} · ${d.region}<br/>${d.budget}`);
      mk.on("click", () => setDetailDem(d));
    });
    prestataires.forEach((p) => {
      const c = regionCoords[p.region]; if (!c) return;
      const mk = L.marker([c[0] + 0.03, c[1] + 0.03]).addTo(layerRef.current!);
      mk.bindPopup(`<b>${p.nom}</b><br/>${p.specialite}<br/>⭐ ${p.note} · ${p.missions} missions`);
      mk.on("click", () => setDetailPres(p));
    });
    if (myPos) {
      L.circleMarker(myPos, { radius: 12, color: "#10b981", fillColor: "#10b981", fillOpacity: 0.8 }).addTo(layerRef.current!).bindPopup("Ma position");
      L.circle(myPos, { radius: 50000, color: "#10b981", fillOpacity: 0.05 }).addTo(layerRef.current!);
    }
  }, [myPos]);

  const activerGeolocation = () => {
    if (!navigator.geolocation) { toast.error("Géolocalisation non disponible"); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const c: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setMyPos(c);
        mapInst.current?.setView(c, 11);
        toast.success("Position activée");
      },
      () => toast.error("Impossible d'obtenir la position")
    );
  };


  const openPayment = (amount: number, desc: string) => {
    setPayAmount(amount);
    setPayDesc(desc);
    setShowPay(true);
  };

  return (
    <div className="p-4 md:p-6 space-y-6 bg-white min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Handshake className="h-6 w-6 text-primary" /> Service Hub
          </h1>
          <p className="text-sm text-muted-foreground">Mise en relation intelligente services & prestataires</p>
        </div>
        <Button onClick={() => openPayment(50000, "Frais de mise en relation Service Hub")} className="gap-1.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:opacity-90">
          <CreditCard className="h-4 w-4" /> Régler une mission
        </Button>
      </div>

      <PaymentModal open={showPay} onOpenChange={setShowPay} amountFCFA={payAmount} description={payDesc} />


      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Demandes actives", value: "28", icon: Zap },
          { label: "Prestataires vérifiés", value: "124", icon: Shield },
          { label: "Taux matching", value: "94%", icon: Users },
          { label: "Note moyenne", value: "4.6/5", icon: Star },
        ].map((kpi) => (
          <Card key={kpi.label}>
            <CardContent className="p-4 flex items-center gap-3">
              <kpi.icon className="h-7 w-7 text-primary" />
              <div><p className="text-xl font-bold text-foreground">{kpi.value}</p><p className="text-xs text-muted-foreground">{kpi.label}</p></div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="demandes">
        <TabsList className="grid grid-cols-4 w-full">
          <TabsTrigger value="demandes">Demandes</TabsTrigger>
          <TabsTrigger value="prestataires">Prestataires</TabsTrigger>
          <TabsTrigger value="missions">Missions</TabsTrigger>
          <TabsTrigger value="carte"><MapPin className="h-3 w-3 mr-1" /> Carte</TabsTrigger>
        </TabsList>


        <TabsContent value="demandes" className="space-y-3">
          {demandes.map((d) => (
            <Card key={d.id} className="cursor-pointer hover:border-primary" onClick={() => setDetailDem(d)}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-foreground">{d.type}</span>
                  <div className="flex gap-1">
                    <Badge variant={urgenceColor[d.urgence as keyof typeof urgenceColor]} className="text-[10px]">{d.urgence}</Badge>
                    <Badge variant={statutColor[d.statut as keyof typeof statutColor]} className="text-[10px]">{d.statut}</Badge>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">{d.demandeur} · <MapPin className="h-3 w-3 inline" /> {d.region}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-muted-foreground">{d.date}</span>
                  <span className="text-sm font-medium text-foreground">{d.budget}</span>
                </div>
                <div className="flex gap-2 mt-2">
                  {d.statut === "en_attente" && (
                    <Button size="sm" className="gap-1" onClick={(e) => { e.stopPropagation(); toast.success("Matching IA lancé"); }}><Zap className="h-3 w-3" /> Matching IA</Button>
                  )}
                  <Button size="sm" variant="outline" className="gap-1" onClick={(e) => { e.stopPropagation(); setDetailDem(d); }}><Eye className="h-3 w-3" /> Détails</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>


        <TabsContent value="prestataires" className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Rechercher un prestataire..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          {prestataires.filter((p) => p.nom.toLowerCase().includes(search.toLowerCase())).map((p) => (
            <Card key={p.id} className="cursor-pointer hover:border-primary" onClick={() => setDetailPres(p)}>
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground">{p.nom}</span>
                    {p.verifie && <Award className="h-4 w-4 text-primary" />}
                  </div>
                  <p className="text-xs text-muted-foreground">{p.specialite} · <MapPin className="h-3 w-3 inline" /> {p.region}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Star className="h-3 w-3 text-amber-500" />
                    <span className="text-xs">{p.note}</span>
                    <span className="text-xs text-muted-foreground">· {p.missions} missions</span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge variant={p.disponible ? "default" : "secondary"} className="text-[10px]">
                    {p.disponible ? "Disponible" : "Occupé"}
                  </Badge>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => e.stopPropagation()}><Phone className="h-3 w-3" /></Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => e.stopPropagation()}><MessageSquare className="h-3 w-3" /></Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>


        <TabsContent value="missions" className="space-y-3">
          {missions.map((m) => (
            <Card key={m.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-foreground">{m.service}</span>
                  <span className="text-sm font-medium text-foreground">{m.montant}</span>
                </div>
                <p className="text-xs text-muted-foreground">{m.client} → {m.prestataire}</p>
                <Progress value={m.progression} className="h-2 mt-2" />
                <div className="flex justify-between mt-1 text-[10px] text-muted-foreground">
                  <span>{m.debut} → {m.fin}</span>
                  <span>{m.progression}%</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="carte" className="space-y-3">
          <div className="flex gap-2">
            <Button onClick={activerGeolocation} className="gap-1.5"><LocateFixed className="h-4 w-4" /> Activer ma position</Button>
            {myPos && <Badge variant="outline" className="self-center">Pos: {myPos[0].toFixed(3)}, {myPos[1].toFixed(3)}</Badge>}
          </div>
          <Card><CardContent className="p-3"><div ref={mapRef} style={{ height: 500 }} className="rounded-lg border" /></CardContent></Card>
          <p className="text-xs text-muted-foreground">🔴 Demandes urgentes · 🔵 Demandes normales · 📍 Prestataires · 🟢 Votre position (rayon 50km)</p>
        </TabsContent>
      </Tabs>

      <Dialog open={!!detailDem} onOpenChange={(o) => !o && setDetailDem(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{detailDem?.type}</DialogTitle></DialogHeader>
          {detailDem && (
            <div className="space-y-2 text-sm">
              <p><b>Demandeur:</b> {detailDem.demandeur}</p>
              <p><b>Région:</b> {detailDem.region}</p>
              <p><b>Date:</b> {detailDem.date}</p>
              <p><b>Budget:</b> <span className="text-primary font-bold">{detailDem.budget}</span></p>
              <div className="flex gap-1"><Badge variant={urgenceColor[detailDem.urgence as keyof typeof urgenceColor]}>{detailDem.urgence}</Badge><Badge>{detailDem.statut}</Badge></div>
            </div>
          )}
          <DialogFooter><Button onClick={() => { setDetailDem(null); openPayment(50000, "Frais de mise en relation"); }}><CreditCard className="h-4 w-4 mr-1" />Postuler / Payer</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!detailPres} onOpenChange={(o) => !o && setDetailPres(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle className="flex items-center gap-2">{detailPres?.nom} {detailPres?.verifie && <Award className="h-4 w-4 text-primary" />}</DialogTitle></DialogHeader>
          {detailPres && (
            <div className="space-y-2 text-sm">
              <p><b>Spécialité:</b> {detailPres.specialite}</p>
              <p><b>Région:</b> {detailPres.region}</p>
              <p><b>Note:</b> ⭐ {detailPres.note} · {detailPres.missions} missions</p>
              <Badge variant={detailPres.disponible ? "default" : "secondary"}>{detailPres.disponible ? "Disponible" : "Occupé"}</Badge>
            </div>
          )}
          <DialogFooter className="gap-2"><Button variant="outline"><Phone className="h-4 w-4 mr-1" />Appeler</Button><Button><MessageSquare className="h-4 w-4 mr-1" />Contacter</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

