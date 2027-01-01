import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Send } from "lucide-react";
import { toast } from "sonner";

interface AdminDocFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const docTypes = [
  "Licence de pêche (DPM)",
  "Déclaration douanière export",
  "Certificat sanitaire (DITP)",
  "Contrat de vente B2B",
  "Autorisation zone protégée",
  "Attestation conformité produit",
  "Convention coopérative",
  "Demande de subvention",
];

export function AdminDocForm({ open, onOpenChange }: AdminDocFormProps) {
  const [form, setForm] = useState({
    type: "", titre: "", demandeur: "", structure: "", reference: "",
    description: "", urgence: "normale", echeance: "",
  });

  const submit = () => {
    if (!form.type || !form.titre || !form.demandeur) {
      toast.error("Type, titre et demandeur sont obligatoires");
      return;
    }
    const ref = form.reference || `${form.type.split(" ")[0].toUpperCase().slice(0, 3)}-${Date.now().toString(36).toUpperCase()}`;
    toast.success("Document généré avec succès", {
      description: `Référence : ${ref} · Statut : En attente de validation`,
    });
    onOpenChange(false);
    setForm({ type: "", titre: "", demandeur: "", structure: "", reference: "", description: "", urgence: "normale", echeance: "" });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg bg-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><FileText className="h-5 w-5 text-primary" /> Nouveau document administratif</DialogTitle>
          <DialogDescription>Génération automatique avec API ministérielle (DPM, Douanes, DITP).</DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <Label>Type de document *</Label>
            <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
              <SelectTrigger className="bg-white"><SelectValue placeholder="Sélectionnez un type" /></SelectTrigger>
              <SelectContent>{docTypes.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label>Titre du document *</Label><Input value={form.titre} onChange={(e) => setForm({ ...form, titre: e.target.value })} className="bg-white" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Demandeur *</Label><Input value={form.demandeur} onChange={(e) => setForm({ ...form, demandeur: e.target.value })} className="bg-white" /></div>
            <div><Label>Structure</Label><Input value={form.structure} onChange={(e) => setForm({ ...form, structure: e.target.value })} placeholder="Coopérative, Usine..." className="bg-white" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Urgence</Label>
              <Select value={form.urgence} onValueChange={(v) => setForm({ ...form, urgence: v })}>
                <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="normale">Normale</SelectItem>
                  <SelectItem value="urgente">Urgente</SelectItem>
                  <SelectItem value="critique">Critique</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Échéance souhaitée</Label><Input type="date" value={form.echeance} onChange={(e) => setForm({ ...form, echeance: e.target.value })} className="bg-white" /></div>
          </div>
          <div><Label>Description / Contexte</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="bg-white" /></div>
          <Button className="w-full" onClick={submit}><Send className="mr-2 h-4 w-4" /> Générer & soumettre</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
