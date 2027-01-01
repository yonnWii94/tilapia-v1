import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { PaymentModal } from "@/components/payment/PaymentModal";
import { HandCoins, Plus, Users, Wallet, Vote, MessageCircle, Bell, History, Send, ShieldCheck, Crown } from "lucide-react";
import { toast } from "sonner";

type TontineType = "rotative" | "accumulee";
type Frequence = "journaliere" | "hebdomadaire" | "mensuelle";

interface Member { id: string; nom: string; tel: string; role: "admin" | "tresorier" | "membre"; }
interface Transaction { id: string; memberId: string; type: "cotisation" | "retrait" | "ajustement"; montant: number; methode?: "wave" | "orange_money" | "carte"; ts: number; note?: string; }
interface VoteItem { id: string; titre: string; description: string; pour: string[]; contre: string[]; etat: "ouvert" | "ferme"; createdAt: number; }
interface Message { id: string; auteurId: string; texte: string; ts: number; }

interface Tontine {
  id: string;
  nom: string;
  type: TontineType;
  cotisation: number;
  frequence: Frequence;
  objectif?: number;
  membres: Member[];
  transactions: Transaction[];
  votes: VoteItem[];
  messages: Message[];
  prochainTour?: string;
  tourIndex: number;
  inviteCode: string;
  createdAt: number;
}

const STORAGE_KEY = "tontines_v1";

function loadAll(): Tontine[] {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || seed(); } catch { return seed(); }
}
function saveAll(list: Tontine[]) { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); }

function seed(): Tontine[] {
  return [
    {
      id: "t1", nom: "GIE Pêcheurs Thiaroye", type: "rotative", cotisation: 10000, frequence: "hebdomadaire",
      objectif: 0, tourIndex: 1, inviteCode: "THIAR-7821", createdAt: Date.now() - 86400000 * 30,
      membres: [
        { id: "m1", nom: "Modou Faye", tel: "+221 77 100 10 10", role: "admin" },
        { id: "m2", nom: "Aïda Diop", tel: "+221 77 200 20 20", role: "tresorier" },
        { id: "m3", nom: "Lamine Sow", tel: "+221 77 300 30 30", role: "membre" },
        { id: "m4", nom: "Khady Ndiaye", tel: "+221 77 400 40 40", role: "membre" },
      ],
      transactions: [
        { id: "tr1", memberId: "m1", type: "cotisation", montant: 10000, methode: "wave", ts: Date.now() - 86400000 * 7 },
        { id: "tr2", memberId: "m2", type: "cotisation", montant: 10000, methode: "orange_money", ts: Date.now() - 86400000 * 7 },
      ],
      votes: [],
      messages: [{ id: "msg1", auteurId: "m1", texte: "Bonjour à tous, prochain tour vendredi !", ts: Date.now() - 3600000 }],
      prochainTour: "Vendredi 18h",
    },
    {
      id: "t2", nom: "Femmes Transformatrices Mbour", type: "accumulee", cotisation: 5000, frequence: "mensuelle",
      objectif: 500000, tourIndex: 1, inviteCode: "MBOUR-3344", createdAt: Date.now() - 86400000 * 60,
      membres: [
        { id: "m5", nom: "Fatou Sarr", tel: "+221 77 500 50 50", role: "admin" },
        { id: "m6", nom: "Awa Ba", tel: "+221 77 600 60 60", role: "membre" },
      ],
      transactions: [
        { id: "tr3", memberId: "m5", type: "cotisation", montant: 5000, methode: "wave", ts: Date.now() - 86400000 * 30 },
      ],
      votes: [], messages: [],
    },
  ];
}

export default function Tontine() {
  const [tontines, setTontines] = useState<Tontine[]>([]);
  const [selId, setSelId] = useState<string | null>(null);
  const [openNew, setOpenNew] = useState(false);
  const [openJoin, setOpenJoin] = useState(false);
  const [openCotiser, setOpenCotiser] = useState(false);
  const [openMember, setOpenMember] = useState(false);
  const [openVote, setOpenVote] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [payAmount, setPayAmount] = useState(0);
  const [payDesc, setPayDesc] = useState("");
  const [pendingTx, setPendingTx] = useState<{ tontineId: string; memberId: string; methode: Transaction["methode"] } | null>(null);

  const [newT, setNewT] = useState<Partial<Tontine>>({ type: "rotative", frequence: "hebdomadaire", cotisation: 5000, objectif: 0 });
  const [joinCode, setJoinCode] = useState("");
  const [coMemberId, setCoMemberId] = useState("");
  const [coMethode, setCoMethode] = useState<Transaction["methode"]>("wave");
  const [newMember, setNewMember] = useState({ nom: "", tel: "" });
  const [newVote, setNewVote] = useState({ titre: "", description: "" });
  const [chat, setChat] = useState("");

  useEffect(() => { const l = loadAll(); setTontines(l); setSelId(l[0]?.id || null); }, []);
  useEffect(() => { if (tontines.length) saveAll(tontines); }, [tontines]);

  const sel = useMemo(() => tontines.find((t) => t.id === selId) || null, [tontines, selId]);
  const update = (id: string, patch: (t: Tontine) => Tontine) =>
    setTontines((p) => p.map((t) => (t.id === id ? patch(t) : t)));

  const totalCollecte = sel ? sel.transactions.filter((t) => t.type === "cotisation").reduce((s, t) => s + t.montant, 0)
    - sel.transactions.filter((t) => t.type === "retrait").reduce((s, t) => s + t.montant, 0) : 0;

  const createTontine = () => {
    if (!newT.nom) { toast.error("Nom requis"); return; }
    const t: Tontine = {
      id: crypto.randomUUID(),
      nom: newT.nom!, type: newT.type as TontineType, cotisation: +newT.cotisation! || 5000,
      frequence: newT.frequence as Frequence, objectif: +newT.objectif! || 0,
      membres: [{ id: crypto.randomUUID(), nom: "Vous", tel: "+221 ...", role: "admin" }],
      transactions: [], votes: [], messages: [], tourIndex: 1,
      inviteCode: Math.random().toString(36).slice(2, 8).toUpperCase(),
      createdAt: Date.now(),
    };
    setTontines((p) => [t, ...p]);
    setSelId(t.id); setOpenNew(false);
    toast.success("Tontine créée");
  };

  const joinByCode = () => {
    const found = tontines.find((t) => t.inviteCode.toLowerCase() === joinCode.toLowerCase());
    if (!found) { toast.error("Code invalide"); return; }
    setSelId(found.id); setOpenJoin(false); setJoinCode("");
    toast.success("Vous rejoignez " + found.nom);
  };

  const startCotisation = () => {
    if (!sel || !coMemberId) { toast.error("Sélectionnez un membre"); return; }
    setPayAmount(sel.cotisation);
    setPayDesc(`Cotisation ${sel.nom} · ${sel.membres.find((m) => m.id === coMemberId)?.nom}`);
    setPendingTx({ tontineId: sel.id, memberId: coMemberId, methode: coMethode });
    setPayOpen(true);
    setOpenCotiser(false);
  };

  const finishCotisation = () => {
    if (!pendingTx || !sel) return;
    update(pendingTx.tontineId, (t) => ({
      ...t,
      transactions: [{ id: crypto.randomUUID(), memberId: pendingTx.memberId, type: "cotisation", montant: t.cotisation, methode: pendingTx.methode, ts: Date.now() }, ...t.transactions],
    }));
    toast.success("Cotisation enregistrée");
    setPendingTx(null);
  };

  const addMember = () => {
    if (!sel || !newMember.nom) return;
    update(sel.id, (t) => ({ ...t, membres: [...t.membres, { id: crypto.randomUUID(), nom: newMember.nom, tel: newMember.tel, role: "membre" }] }));
    setNewMember({ nom: "", tel: "" }); setOpenMember(false);
    toast.success("Membre ajouté");
  };

  const promote = (mid: string, role: Member["role"]) => sel && update(sel.id, (t) => ({ ...t, membres: t.membres.map((m) => m.id === mid ? { ...m, role } : m) }));

  const createVote = () => {
    if (!sel || !newVote.titre) return;
    update(sel.id, (t) => ({ ...t, votes: [{ id: crypto.randomUUID(), titre: newVote.titre, description: newVote.description, pour: [], contre: [], etat: "ouvert", createdAt: Date.now() }, ...t.votes] }));
    setNewVote({ titre: "", description: "" }); setOpenVote(false);
    toast.success("Vote ouvert");
  };

  const vote = (vid: string, side: "pour" | "contre", memberId: string) => sel && update(sel.id, (t) => ({
    ...t, votes: t.votes.map((v) => v.id === vid ? { ...v, pour: side === "pour" ? [...new Set([...v.pour, memberId])] : v.pour.filter(x => x !== memberId), contre: side === "contre" ? [...new Set([...v.contre, memberId])] : v.contre.filter(x => x !== memberId) } : v),
  }));

  const sendMsg = () => {
    if (!sel || !chat.trim()) return;
    update(sel.id, (t) => ({ ...t, messages: [{ id: crypto.randomUUID(), auteurId: t.membres[0]?.id || "", texte: chat, ts: Date.now() }, ...t.messages] }));
    setChat("");
  };

  return (
    <div className="p-4 md:p-6 space-y-6 bg-white min-h-screen">
      <PaymentModal open={payOpen} onOpenChange={(o) => { setPayOpen(o); if (!o) finishCotisation(); }} amountFCFA={payAmount} description={payDesc} onSuccess={finishCotisation} />

      <div className="flex flex-wrap justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><HandCoins className="h-6 w-6 text-primary" /> Tontine Solidaire</h1>
          <p className="text-sm text-muted-foreground">Épargne rotative & accumulée · Wave / Orange Money · Gouvernance transparente</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setOpenJoin(true)}><Users className="h-4 w-4 mr-1" /> Rejoindre</Button>
          <Button onClick={() => setOpenNew(true)}><Plus className="h-4 w-4 mr-1" /> Créer une tontine</Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-4">
        <div className="space-y-2 lg:col-span-1">
          {tontines.map((t) => (
            <Card key={t.id} onClick={() => setSelId(t.id)} className={`cursor-pointer ${sel?.id === t.id ? "border-primary" : ""}`}>
              <CardContent className="p-3">
                <p className="font-semibold text-sm">{t.nom}</p>
                <div className="flex gap-1 mt-1">
                  <Badge variant="outline" className="text-[9px]">{t.type}</Badge>
                  <Badge variant="secondary" className="text-[9px]">{t.frequence}</Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{t.membres.length} membres · {t.cotisation.toLocaleString()} F</p>
                <p className="text-[10px] text-muted-foreground">Code: <b>{t.inviteCode}</b></p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="lg:col-span-3 space-y-3">
          {!sel && <Card><CardContent className="p-8 text-center text-sm text-muted-foreground">Sélectionnez ou créez une tontine</CardContent></Card>}

          {sel && (
            <>
              <Card>
                <CardContent className="p-4">
                  <div className="flex flex-wrap justify-between items-center gap-3">
                    <div>
                      <h2 className="text-xl font-bold flex items-center gap-2"><Wallet className="h-5 w-5 text-primary" /> {sel.nom}</h2>
                      <p className="text-xs text-muted-foreground">Tour #{sel.tourIndex} · Prochain: {sel.prochainTour || "à définir"}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary">{totalCollecte.toLocaleString()} F</p>
                      <p className="text-xs text-muted-foreground">Fonds collectés</p>
                    </div>
                  </div>
                  {sel.type === "accumulee" && sel.objectif ? (
                    <div className="mt-3">
                      <Progress value={Math.min(100, (totalCollecte / sel.objectif) * 100)} className="h-2" />
                      <p className="text-[10px] text-muted-foreground mt-1">Objectif: {sel.objectif.toLocaleString()} F · {Math.round((totalCollecte / sel.objectif) * 100)}%</p>
                    </div>
                  ) : null}
                  <div className="flex gap-2 mt-3 flex-wrap">
                    <Button size="sm" onClick={() => setOpenCotiser(true)}><Wallet className="h-3 w-3 mr-1" /> Cotiser ({sel.cotisation.toLocaleString()} F)</Button>
                    <Button size="sm" variant="outline" onClick={() => setOpenMember(true)}><Plus className="h-3 w-3 mr-1" /> Membre</Button>
                    <Button size="sm" variant="outline" onClick={() => setOpenVote(true)}><Vote className="h-3 w-3 mr-1" /> Vote</Button>
                    <Button size="sm" variant="outline" onClick={() => { toast.success("Rappels envoyés à " + sel.membres.length + " membres"); }}><Bell className="h-3 w-3 mr-1" /> Rappels</Button>
                  </div>
                </CardContent>
              </Card>

              <Tabs defaultValue="membres">
                <TabsList className="grid grid-cols-4">
                  <TabsTrigger value="membres"><Users className="h-3 w-3 mr-1" /> Membres</TabsTrigger>
                  <TabsTrigger value="transactions"><History className="h-3 w-3 mr-1" /> Historique</TabsTrigger>
                  <TabsTrigger value="votes"><Vote className="h-3 w-3 mr-1" /> Votes</TabsTrigger>
                  <TabsTrigger value="chat"><MessageCircle className="h-3 w-3 mr-1" /> Chat</TabsTrigger>
                </TabsList>

                <TabsContent value="membres" className="space-y-2">
                  {sel.membres.map((m) => (
                    <Card key={m.id}><CardContent className="p-3 flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-sm flex items-center gap-2">{m.nom}
                          {m.role === "admin" && <Crown className="h-3 w-3 text-amber-500" />}
                          {m.role === "tresorier" && <ShieldCheck className="h-3 w-3 text-emerald-600" />}
                        </p>
                        <p className="text-xs text-muted-foreground">{m.tel} · <Badge variant="outline" className="text-[9px]">{m.role}</Badge></p>
                      </div>
                      <Select value={m.role} onValueChange={(v) => promote(m.id, v as Member["role"])}>
                        <SelectTrigger className="h-7 w-[120px]"><SelectValue /></SelectTrigger>
                        <SelectContent><SelectItem value="admin">Admin</SelectItem><SelectItem value="tresorier">Trésorier</SelectItem><SelectItem value="membre">Membre</SelectItem></SelectContent>
                      </Select>
                    </CardContent></Card>
                  ))}
                </TabsContent>

                <TabsContent value="transactions" className="space-y-2">
                  {sel.transactions.length === 0 && <p className="text-center text-sm text-muted-foreground py-4">Aucune transaction</p>}
                  {sel.transactions.map((tr) => (
                    <Card key={tr.id}><CardContent className="p-3 flex justify-between text-sm">
                      <div>
                        <p className="font-medium">{sel.membres.find((m) => m.id === tr.memberId)?.nom || "—"}</p>
                        <p className="text-xs text-muted-foreground">{new Date(tr.ts).toLocaleString("fr-FR")} · {tr.methode || "—"}</p>
                      </div>
                      <div className="text-right">
                        <p className={tr.type === "cotisation" ? "text-emerald-600 font-semibold" : "text-destructive font-semibold"}>
                          {tr.type === "cotisation" ? "+" : "-"}{tr.montant.toLocaleString()} F
                        </p>
                        <Badge variant="outline" className="text-[9px]">{tr.type}</Badge>
                      </div>
                    </CardContent></Card>
                  ))}
                </TabsContent>

                <TabsContent value="votes" className="space-y-2">
                  {sel.votes.length === 0 && <p className="text-center text-sm text-muted-foreground py-4">Aucun vote en cours</p>}
                  {sel.votes.map((v) => (
                    <Card key={v.id}><CardContent className="p-3 space-y-2">
                      <div>
                        <p className="font-semibold text-sm">{v.titre}</p>
                        <p className="text-xs text-muted-foreground">{v.description}</p>
                      </div>
                      <div className="flex gap-2 text-xs">
                        <Button size="sm" variant="outline" onClick={() => vote(v.id, "pour", sel.membres[0]?.id || "")}>👍 Pour ({v.pour.length})</Button>
                        <Button size="sm" variant="outline" onClick={() => vote(v.id, "contre", sel.membres[0]?.id || "")}>👎 Contre ({v.contre.length})</Button>
                      </div>
                    </CardContent></Card>
                  ))}
                </TabsContent>

                <TabsContent value="chat" className="space-y-2">
                  <div className="flex gap-2">
                    <Input value={chat} onChange={(e) => setChat(e.target.value)} placeholder="Message au groupe..." onKeyDown={(e) => e.key === "Enter" && sendMsg()} />
                    <Button onClick={sendMsg}><Send className="h-3 w-3" /></Button>
                  </div>
                  <div className="space-y-1 max-h-[300px] overflow-auto">
                    {sel.messages.map((m) => (
                      <Card key={m.id}><CardContent className="p-2 text-xs">
                        <p className="font-semibold">{sel.membres.find((x) => x.id === m.auteurId)?.nom || "Membre"}</p>
                        <p>{m.texte}</p>
                        <p className="text-[10px] text-muted-foreground">{new Date(m.ts).toLocaleString("fr-FR")}</p>
                      </CardContent></Card>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </>
          )}
        </div>
      </div>

      <Dialog open={openNew} onOpenChange={setOpenNew}>
        <DialogContent>
          <DialogHeader><DialogTitle>Créer une tontine</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Nom *</Label><Input value={newT.nom || ""} onChange={(e) => setNewT({ ...newT, nom: e.target.value })} placeholder="Ex: GIE Pêcheurs Yoff" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Type</Label>
                <Select value={newT.type} onValueChange={(v) => setNewT({ ...newT, type: v as TontineType })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="rotative">Rotative</SelectItem><SelectItem value="accumulee">Accumulée</SelectItem></SelectContent>
                </Select>
              </div>
              <div><Label>Fréquence</Label>
                <Select value={newT.frequence} onValueChange={(v) => setNewT({ ...newT, frequence: v as Frequence })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="journaliere">Journalière</SelectItem><SelectItem value="hebdomadaire">Hebdomadaire</SelectItem><SelectItem value="mensuelle">Mensuelle</SelectItem></SelectContent>
                </Select>
              </div>
              <div><Label>Cotisation (FCFA)</Label><Input type="number" value={newT.cotisation} onChange={(e) => setNewT({ ...newT, cotisation: +e.target.value })} /></div>
              {newT.type === "accumulee" && <div><Label>Objectif (FCFA)</Label><Input type="number" value={newT.objectif} onChange={(e) => setNewT({ ...newT, objectif: +e.target.value })} /></div>}
            </div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setOpenNew(false)}>Annuler</Button><Button onClick={createTontine}>Créer</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={openJoin} onOpenChange={setOpenJoin}>
        <DialogContent>
          <DialogHeader><DialogTitle>Rejoindre par code</DialogTitle></DialogHeader>
          <div><Label>Code d'invitation</Label><Input value={joinCode} onChange={(e) => setJoinCode(e.target.value)} placeholder="Ex: THIAR-7821" /></div>
          <DialogFooter><Button variant="outline" onClick={() => setOpenJoin(false)}>Annuler</Button><Button onClick={joinByCode}>Rejoindre</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={openCotiser} onOpenChange={setOpenCotiser}>
        <DialogContent>
          <DialogHeader><DialogTitle>Effectuer une cotisation</DialogTitle></DialogHeader>
          {sel && (
            <div className="space-y-3">
              <div><Label>Membre cotisant</Label>
                <Select value={coMemberId} onValueChange={setCoMemberId}>
                  <SelectTrigger><SelectValue placeholder="Choisir un membre" /></SelectTrigger>
                  <SelectContent>{sel.membres.map((m) => <SelectItem key={m.id} value={m.id}>{m.nom}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Méthode de paiement</Label>
                <Select value={coMethode} onValueChange={(v) => setCoMethode(v as Transaction["methode"])}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="wave">Wave</SelectItem><SelectItem value="orange_money">Orange Money</SelectItem><SelectItem value="carte">Carte bancaire</SelectItem></SelectContent>
                </Select>
              </div>
              <p className="text-sm text-muted-foreground">Montant: <b>{sel.cotisation.toLocaleString()} FCFA</b></p>
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setOpenCotiser(false)}>Annuler</Button><Button onClick={startCotisation}>Payer</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={openMember} onOpenChange={setOpenMember}>
        <DialogContent>
          <DialogHeader><DialogTitle>Ajouter un membre</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Nom</Label><Input value={newMember.nom} onChange={(e) => setNewMember({ ...newMember, nom: e.target.value })} /></div>
            <div><Label>Téléphone</Label><Input value={newMember.tel} onChange={(e) => setNewMember({ ...newMember, tel: e.target.value })} /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setOpenMember(false)}>Annuler</Button><Button onClick={addMember}>Ajouter</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={openVote} onOpenChange={setOpenVote}>
        <DialogContent>
          <DialogHeader><DialogTitle>Nouveau vote</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Titre</Label><Input value={newVote.titre} onChange={(e) => setNewVote({ ...newVote, titre: e.target.value })} placeholder="Ex: Utiliser le fonds pour acheter un moteur" /></div>
            <div><Label>Description</Label><Textarea value={newVote.description} onChange={(e) => setNewVote({ ...newVote, description: e.target.value })} /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setOpenVote(false)}>Annuler</Button><Button onClick={createVote}>Ouvrir le vote</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
