import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Leaf, Star, ShoppingCart, Award, Users, TrendingUp, Sparkles, MapPin } from "lucide-react";
import { PaymentModal } from "@/components/payment/PaymentModal";
import { toast } from "sonner";

const produits = [
  { id: "a1", nom: "Spiruline Bio Casamance", type: "Algue alimentaire", prix: 12000, unit: "kg", img: "https://images.unsplash.com/photo-1559496417-e7f25cb247f3?w=600&q=80", note: 4.9, vendeur: "Coop. Algues Ziguinchor", certif: "Bio AB · ESR" },
  { id: "a2", nom: "Wakame séchée", type: "Algue alimentaire", prix: 8500, unit: "kg", img: "https://images.unsplash.com/photo-1586985288056-9d3a4f4f1f9e?w=600&q=80", note: 4.7, vendeur: "Marines de Joal", certif: "HACCP" },
  { id: "a3", nom: "Crevettes d'élevage", type: "Aquaculture", prix: 14000, unit: "kg", img: "https://images.unsplash.com/photo-1615141982883-c7ad0e69fd62?w=600&q=80", note: 4.8, vendeur: "Aquaferme Kayar", certif: "ASC · Bio" },
  { id: "a4", nom: "Biofertilisant algues", type: "Agriculture", prix: 4500, unit: "5L", img: "https://images.unsplash.com/photo-1592978722889-c89dc1de6dec?w=600&q=80", note: 4.6, vendeur: "GreenSea Sénégal", certif: "Ecocert" },
  { id: "a5", nom: "Aquafeed enrichi", type: "Aquaculture", prix: 3200, unit: "10kg", img: "https://images.unsplash.com/photo-1518152006812-edab29b069ac?w=600&q=80", note: 4.5, vendeur: "FeedTech", certif: "GMP+" },
  { id: "a6", nom: "Compléments oméga-3", type: "Santé", prix: 18000, unit: "60 caps", img: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&q=80", note: 4.9, vendeur: "Marine Bio SA", certif: "GMP · ISO 22000" },
];

export default function MarcheAlgues() {
  const [tab, setTab] = useState("catalogue");
  const [showPay, setShowPay] = useState(false);
  const [selectedAmount, setSelectedAmount] = useState(0);
  const [selectedDesc, setSelectedDesc] = useState("");

  const handleBuy = (p: typeof produits[0]) => {
    setSelectedAmount(p.prix);
    setSelectedDesc(`${p.nom} (${p.unit}) — ${p.vendeur}`);
    setShowPay(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50">
      <div className="container mx-auto px-4 py-6">
        {/* HERO */}
        <div className="rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-500 to-cyan-500 p-6 md:p-10 mb-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=1600&q=80')", backgroundSize: "cover" }} />
          <div className="relative z-10">
            <Badge className="mb-3 bg-white/20 text-white border-white/30"><Sparkles className="h-3 w-3 mr-1" />Économie bleue durable</Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3"><Leaf className="h-8 w-8" /> Marché Algues & Aquaculture</h1>
            <p className="text-white/90 max-w-2xl">
              Marketplace dédiée aux produits dérivés marins : algues comestibles, biofertilisants, aquafeed, crustacés d'élevage.
              Soutenez les coopératives algues du Sénégal.
            </p>
          </div>
        </div>

        <PaymentModal open={showPay} onOpenChange={setShowPay} amountFCFA={selectedAmount} description={selectedDesc} />

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="catalogue">🌿 Catalogue</TabsTrigger>
            <TabsTrigger value="cooperatives">👥 Coopératives</TabsTrigger>
            <TabsTrigger value="reglementation">📜 Réglementation</TabsTrigger>
          </TabsList>

          <TabsContent value="catalogue">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {produits.map((p) => (
                <Card key={p.id} className="bg-white overflow-hidden hover:shadow-xl transition-shadow">
                  <div className="h-48 overflow-hidden bg-gradient-to-br from-emerald-100 to-teal-100">
                    <img src={p.img} alt={p.nom} className="h-full w-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.svg"; }} />
                  </div>
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold">{p.nom}</h3>
                        <Badge variant="outline" className="text-[10px] mt-1">{p.type}</Badge>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-emerald-600">{p.prix.toLocaleString()}</p>
                        <p className="text-[10px] text-muted-foreground">FCFA / {p.unit}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-xs">
                      <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                      <span className="font-medium">{p.note}</span>
                      <span className="text-muted-foreground">· {p.vendeur}</span>
                    </div>
                    <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 text-[10px]"><Award className="h-2.5 w-2.5 mr-1" />{p.certif}</Badge>
                    <Button onClick={() => handleBuy(p)} className="w-full mt-2 bg-gradient-to-r from-emerald-600 to-teal-500"><ShoppingCart className="mr-2 h-4 w-4" />Acheter</Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="cooperatives">
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { nom: "Coop. Algues Ziguinchor", membres: 142, region: "Casamance", specialite: "Spiruline, wakame", ca: "85M FCFA/an" },
                { nom: "Marines de Joal", membres: 87, region: "Petite Côte", specialite: "Algues séchées", ca: "42M FCFA/an" },
                { nom: "Aquaferme Kayar", membres: 56, region: "Cap Vert", specialite: "Crustacés bio", ca: "120M FCFA/an" },
                { nom: "GreenSea Sénégal", membres: 230, region: "National", specialite: "Biofertilisants", ca: "210M FCFA/an" },
              ].map((c) => (
                <Card key={c.nom} className="bg-white">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold flex items-center gap-1"><Users className="h-4 w-4 text-emerald-600" />{c.nom}</h3>
                        <p className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" />{c.region}</p>
                      </div>
                      <Badge>{c.membres} membres</Badge>
                    </div>
                    <p className="text-sm mt-2"><strong>Spécialité :</strong> {c.specialite}</p>
                    <p className="text-sm flex items-center gap-1 mt-1"><TrendingUp className="h-4 w-4 text-emerald-600" />{c.ca}</p>
                    <Button variant="outline" size="sm" className="mt-3 w-full">Soutenir / Investir</Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="reglementation">
            <Card className="bg-white">
              <CardHeader><CardTitle>Cadre réglementaire</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3">
                  <p className="font-semibold text-emerald-900">🇸🇳 Sénégal — Sécurité alimentaire</p>
                  <p className="text-emerald-800">Arrêté n°007369/MPAES du 09/05/2017 relatif au contrôle sanitaire des produits aquacoles.</p>
                </div>
                <div className="rounded-lg bg-blue-50 border border-blue-200 p-3">
                  <p className="font-semibold text-blue-900">🇪🇺 Export UE</p>
                  <p className="text-blue-800">Règlement (CE) n°852/2004 + 853/2004. Établissement agréé DITP requis.</p>
                </div>
                <div className="rounded-lg bg-purple-50 border border-purple-200 p-3">
                  <p className="font-semibold text-purple-900">🌱 Certifications recommandées</p>
                  <p className="text-purple-800">ASC (Aquaculture Stewardship Council), Bio AB, ESR (Équitable, Solidaire, Responsable), HACCP.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
