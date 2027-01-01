import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Handshake, Copy, Share2, Users, Building2, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { useAuditLog } from "@/contexts/AuditLogContext";

interface Invite { id: string; nom: string; type: "pecheur" | "vendeur" | "cooperative"; tel: string; status: "envoye" | "inscrit" | "actif"; commission: number; date: number; }

const KEY = "halio.parrainage.v1";
const initial: Invite[] = [
  { id: "1", nom: "Coop. Mbour Pêche", type: "cooperative", tel: "+221 77 555 11 22", status: "actif", commission: 25000, date: Date.now() - 7 * 86400000 },
  { id: "2", nom: "Modou Sarr", type: "pecheur", tel: "+221 77 444 33 44", status: "inscrit", commission: 5000, date: Date.now() - 2 * 86400000 },
  { id: "3", nom: "Aïssa Diop", type: "vendeur", tel: "+221 77 333 22 11", status: "envoye", commission: 0, date: Date.now() - 86400000 },
];

const rewards = { pecheur: 5000, vendeur: 10000, cooperative: 25000 };

export default function Parrainage() {
  const [invites, setInvites] = useState<Invite[]>(initial);
  const [nom, setNom] = useState("");
  const [tel, setTel] = useState("");
  const [type, setType] = useState<Invite["type"]>("pecheur");
  const code = "HALIO-AMB-2026";
  const { log } = useAuditLog();

  useEffect(() => { try { const r = localStorage.getItem(KEY); if (r) setInvites(JSON.parse(r)); } catch {} }, []);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(invites)); }, [invites]);

  const inviter = () => {
    if (!nom || !tel) { toast.error("Nom et téléphone requis"); return; }
    const n: Invite = { id: crypto.randomUUID(), nom, tel, type, status: "envoye", commission: 0, date: Date.now() };
    setInvites([n, ...invites]);
    setNom(""); setTel("");
    log({ actor: "user", domain: "parrainage", action: "invitation_envoyee", target: nom, comment: `${type} via ${tel}` });
    toast.success(`Invitation SMS envoyée à ${nom}`);
  };

  const total = invites.reduce((s, i) => s + i.commission, 0);
  const actifs = invites.filter(i => i.status === "actif").length;

  return (
    <div className="p-4 md:p-6 space-y-6 bg-white min-h-screen">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><Handshake className="h-6 w-6 text-primary" />Parrainage</h1>
        <p className="text-sm text-muted-foreground">Parrainez coopératives, pêcheurs et vendeurs · gagnez des commissions</p>
      </div>

      <div className="grid md:grid-cols-4 gap-3">
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Filleuls actifs</p><p className="text-2xl font-bold">{actifs}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Invitations</p><p className="text-2xl font-bold">{invites.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Commissions</p><p className="text-2xl font-bold text-emerald-600">{total.toLocaleString("fr-FR")}</p><p className="text-[10px] text-muted-foreground">FCFA</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Rang ambassadeur</p><p className="text-2xl font-bold">#42</p></CardContent></Card>
      </div>

      <Card className="bg-gradient-to-r from-primary/10 to-sky-50 border-primary/20">
        <CardContent className="p-5 flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-[200px]">
            <p className="text-xs text-muted-foreground mb-1">Votre code de parrainage</p>
            <p className="text-2xl font-bold tracking-wider">{code}</p>
          </div>
          <Button onClick={() => { navigator.clipboard.writeText(code); toast.success("Code copié"); }}><Copy className="h-3 w-3 mr-1" />Copier</Button>
          <Button variant="outline" onClick={() => { navigator.share?.({ title: "Halieutique", text: `Rejoins avec le code ${code}` }).catch(() => toast.info("Partage indisponible")); }}><Share2 className="h-3 w-3 mr-1" />Partager</Button>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base">Inviter un nouveau filleul</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Input placeholder="Nom complet ou raison sociale" value={nom} onChange={e => setNom(e.target.value)} />
            <Input placeholder="Téléphone (+221...)" value={tel} onChange={e => setTel(e.target.value)} />
            <Select value={type} onValueChange={(v: Invite["type"]) => setType(v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="pecheur">Pêcheur (+{rewards.pecheur} FCFA)</SelectItem>
                <SelectItem value="vendeur">Vendeur (+{rewards.vendeur} FCFA)</SelectItem>
                <SelectItem value="cooperative">Coopérative (+{rewards.cooperative} FCFA)</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={inviter} className="w-full"><Users className="h-3 w-3 mr-1" />Envoyer l'invitation</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><TrendingUp className="h-4 w-4" />Mes filleuls</CardTitle></CardHeader>
          <CardContent className="space-y-2 max-h-[400px] overflow-auto">
            {invites.map(i => (
              <div key={i.id} className="border rounded-lg p-3 flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm flex items-center gap-1">
                    {i.type === "cooperative" ? <Building2 className="h-3 w-3" /> : <Users className="h-3 w-3" />}
                    {i.nom}
                  </p>
                  <p className="text-xs text-muted-foreground">{i.tel} · {new Date(i.date).toLocaleDateString("fr-FR")}</p>
                </div>
                <div className="text-right">
                  <Badge variant={i.status === "actif" ? "default" : i.status === "inscrit" ? "secondary" : "outline"}>{i.status}</Badge>
                  {i.commission > 0 && <p className="text-xs text-emerald-600 mt-1">+{i.commission.toLocaleString("fr-FR")} FCFA</p>}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
