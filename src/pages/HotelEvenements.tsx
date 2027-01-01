import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PartyPopper, Users, Fish } from "lucide-react";

const events = [
  { nom: "Mariage Sow-Diop", date: "27/04/2026", couverts: 250, theme: "Buffet fruits de mer", besoins: "Crevettes 15kg, Langoustes 8kg, Mérou 12kg", statut: "Confirmé" },
  { nom: "Séminaire Banque Atlantique", date: "02/05/2026", couverts: 80, theme: "Cocktail dinatoire", besoins: "Tartare thon 5kg, Saumon fumé 3kg", statut: "Devis envoyé" },
  { nom: "Anniversaire Ambassade", date: "10/05/2026", couverts: 120, theme: "Gala maritime", besoins: "Plateau de coquillages, Daurade royale", statut: "En négociation" },
];

export default function HotelEvenements() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <PartyPopper className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Événementiel & Banquets</h1>
          <p className="text-muted-foreground">Planification des grands événements et besoins fraîcheur</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Événements 30j</p>
          <p className="text-3xl font-bold">9</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Couverts prévus</p>
          <p className="text-3xl font-bold">1 240</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">Volume poisson</p>
          <p className="text-3xl font-bold">185 kg</p>
        </Card>
      </div>

      <div className="grid gap-4">
        {events.map((e) => (
          <Card key={e.nom} className="p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-semibold text-lg">{e.nom}</h3>
                <p className="text-sm text-muted-foreground">{e.date} • {e.theme}</p>
              </div>
              <Badge>{e.statut}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm mb-3">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span>{e.couverts} couverts</span>
              </div>
              <div className="flex items-center gap-2">
                <Fish className="h-4 w-4 text-muted-foreground" />
                <span>{e.besoins}</span>
              </div>
            </div>
            <Button variant="outline" size="sm">Pré-commander auprès des coopératives</Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
