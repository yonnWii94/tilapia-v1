import { useMemo, useState } from "react";
import { useAuditLog, AuditEntry } from "@/contexts/AuditLogContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ShieldCheck, Download, Trash2, Search } from "lucide-react";

const domainColors: Record<AuditEntry["domain"], string> = {
  rh: "bg-sky-100 text-sky-700",
  heritage: "bg-amber-100 text-amber-700",
  diamniadio: "bg-violet-100 text-violet-700",
  gps: "bg-emerald-100 text-emerald-700",
  livraison: "bg-blue-100 text-blue-700",
  recompense: "bg-pink-100 text-pink-700",
  parrainage: "bg-orange-100 text-orange-700",
  ambassadeur: "bg-teal-100 text-teal-700",
};

export default function AuditLog() {
  const { entries, clear } = useAuditLog();
  const [q, setQ] = useState("");
  const [dom, setDom] = useState<string>("all");

  const filtered = useMemo(() => entries.filter(e => {
    const matchQ = !q || [e.actor, e.action, e.target, e.comment].filter(Boolean).join(" ").toLowerCase().includes(q.toLowerCase());
    const matchD = dom === "all" || e.domain === dom;
    return matchQ && matchD;
  }), [entries, q, dom]);

  const exportCSV = () => {
    const rows = [["Date", "Acteur", "Domaine", "Action", "Cible", "Commentaire"], ...filtered.map(e => [
      new Date(e.ts).toISOString(), e.actor, e.domain, e.action, e.target ?? "", e.comment ?? ""
    ])];
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = `audit-${Date.now()}.csv`; a.click();
  };

  return (
    <div className="p-4 md:p-6 space-y-6 bg-white min-h-screen">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><ShieldCheck className="h-6 w-6 text-primary" /> Journal d'audit</h1>
          <p className="text-sm text-muted-foreground">Traçabilité complète des actions admin (RH, Héritage, etc.)</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={exportCSV}><Download className="h-3 w-3 mr-1" />CSV</Button>
          <Button variant="destructive" size="sm" onClick={clear}><Trash2 className="h-3 w-3 mr-1" />Effacer</Button>
        </div>
      </div>

      <div className="grid md:grid-cols-4 gap-3">
        <Card><CardContent className="p-3"><p className="text-xs text-muted-foreground">Total</p><p className="text-2xl font-bold">{entries.length}</p></CardContent></Card>
        <Card><CardContent className="p-3"><p className="text-xs text-muted-foreground">RH</p><p className="text-2xl font-bold">{entries.filter(e => e.domain === "rh").length}</p></CardContent></Card>
        <Card><CardContent className="p-3"><p className="text-xs text-muted-foreground">Héritage</p><p className="text-2xl font-bold">{entries.filter(e => e.domain === "heritage").length}</p></CardContent></Card>
        <Card><CardContent className="p-3"><p className="text-xs text-muted-foreground">Diamniadio</p><p className="text-2xl font-bold">{entries.filter(e => e.domain === "diamniadio").length}</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Filtres</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="h-3 w-3 absolute left-2 top-2.5 text-muted-foreground" />
              <Input className="pl-7" placeholder="Rechercher acteur, action, cible..." value={q} onChange={e => setQ(e.target.value)} />
            </div>
            <Select value={dom} onValueChange={setDom}>
              <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous domaines</SelectItem>
                <SelectItem value="rh">RH</SelectItem>
                <SelectItem value="heritage">Héritage</SelectItem>
                <SelectItem value="diamniadio">Diamniadio</SelectItem>
                <SelectItem value="gps">GPS / Géorepérage</SelectItem>
                <SelectItem value="livraison">Livraison</SelectItem>
                <SelectItem value="recompense">Récompenses</SelectItem>
                <SelectItem value="parrainage">Parrainage</SelectItem>
                <SelectItem value="ambassadeur">Ambassadeurs</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="border rounded-lg divide-y max-h-[500px] overflow-auto">
            {filtered.length === 0 && <p className="p-4 text-center text-sm text-muted-foreground">Aucune entrée</p>}
            {filtered.map(e => (
              <div key={e.id} className="p-3 text-sm flex items-start gap-3">
                <Badge className={`${domainColors[e.domain]} border-0`}>{e.domain}</Badge>
                <div className="flex-1">
                  <p className="font-medium">{e.action} {e.target && <span className="text-muted-foreground">— {e.target}</span>}</p>
                  {e.comment && <p className="text-xs text-muted-foreground mt-0.5">{e.comment}</p>}
                  <p className="text-[10px] text-muted-foreground mt-1">{e.actor} · {new Date(e.ts).toLocaleString("fr-FR")}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
