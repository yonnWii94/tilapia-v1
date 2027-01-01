import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Award, FileCheck, ShieldCheck, Upload, AlertCircle } from "lucide-react";
import { toast } from "sonner";

interface LicenceFishingFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const conditions = [
  "Être de nationalité sénégalaise ou résident agréé",
  "Avoir 18 ans révolus",
  "Posséder une pirogue/navire immatriculé(e) DPM",
  "Disposer d'un certificat médical d'aptitude maritime",
  "Avoir suivi la formation sécurité en mer (OMI niveau 1)",
  "Présenter une attestation d'assurance responsabilité civile",
  "Avoir une carte de pêcheur professionnel délivrée par la DPM",
  "Régularité fiscale (quitus fiscal en cours de validité)",
];

const zones = ["Côte Nord (Saint-Louis - Mboro)", "Cap Vert (Dakar - Rufisque)", "Petite Côte (Mbour - Joal)", "Sine Saloum", "Casamance"];
const types = [
  { id: "artisanale", label: "Pêche artisanale (pirogue)", duration: "1 an", fee: 15000 },
  { id: "semi_industrielle", label: "Semi-industrielle", duration: "2 ans", fee: 75000 },
  { id: "industrielle", label: "Industrielle (chalutier)", duration: "3 ans", fee: 250000 },
  { id: "sportive", label: "Pêche sportive/touristique", duration: "1 an", fee: 30000 },
];

export function LicenceFishingForm({ open, onOpenChange }: LicenceFishingFormProps) {
  const [step, setStep] = useState(1);
  const [accepted, setAccepted] = useState<Record<number, boolean>>({});
  const [form, setForm] = useState({
    nom: "", prenom: "", cni: "", dateNaissance: "", telephone: "", email: "",
    adresse: "", region: "",
    typeLicence: "artisanale", zone: "",
    nomBateau: "", immatriculation: "", longueur: "", capacite: "", moteur: "",
    especes: "", techniquesPeche: "",
  });
  const allAccepted = conditions.every((_, i) => accepted[i]);
  const selectedType = types.find((t) => t.id === form.typeLicence);

  const submit = () => {
    toast.success("Demande de licence soumise ✅", {
      description: `Numéro de dossier : LIC-${Date.now().toString(36).toUpperCase()}. Délai DPM : 15 jours ouvrés.`,
    });
    onOpenChange(false);
    setStep(1);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-primary" /> Demande de licence de pêche — DPM Sénégal
          </DialogTitle>
          <DialogDescription>
            Direction des Pêches Maritimes (Ministère de la Pêche). Étape {step}/4.
          </DialogDescription>
        </DialogHeader>

        {/* Stepper */}
        <div className="flex items-center gap-2 mb-2">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className={`h-1.5 flex-1 rounded-full ${step >= s ? "bg-primary" : "bg-muted"}`} />
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-3">
            <div className="rounded-lg border-2 border-amber-200 bg-amber-50 p-3 flex gap-2">
              <ShieldCheck className="h-5 w-5 text-amber-600 flex-shrink-0" />
              <p className="text-xs text-amber-900">
                Veuillez confirmer que vous remplissez chacune des conditions requises par le décret n°2016-1804 portant code de la pêche maritime.
              </p>
            </div>
            {conditions.map((c, i) => (
              <label key={i} className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50 cursor-pointer">
                <Checkbox
                  checked={!!accepted[i]}
                  onCheckedChange={(v) => setAccepted({ ...accepted, [i]: !!v })}
                  className="mt-0.5"
                />
                <span className="text-sm">{c}</span>
              </label>
            ))}
            <Button className="w-full" disabled={!allAccepted} onClick={() => setStep(2)}>
              {allAccepted ? "Continuer" : `Cochez toutes les conditions (${Object.values(accepted).filter(Boolean).length}/${conditions.length})`}
            </Button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <h3 className="font-semibold">Informations personnelles</h3>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Nom *</Label><Input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} className="bg-white" /></div>
              <div><Label>Prénom *</Label><Input value={form.prenom} onChange={(e) => setForm({ ...form, prenom: e.target.value })} className="bg-white" /></div>
              <div><Label>CNI / Passeport *</Label><Input value={form.cni} onChange={(e) => setForm({ ...form, cni: e.target.value })} className="bg-white" /></div>
              <div><Label>Date de naissance *</Label><Input type="date" value={form.dateNaissance} onChange={(e) => setForm({ ...form, dateNaissance: e.target.value })} className="bg-white" /></div>
              <div><Label>Téléphone *</Label><Input type="tel" placeholder="77 ..." value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} className="bg-white" /></div>
              <div><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="bg-white" /></div>
              <div className="col-span-2"><Label>Adresse complète *</Label><Input value={form.adresse} onChange={(e) => setForm({ ...form, adresse: e.target.value })} className="bg-white" /></div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(1)}>Retour</Button>
              <Button className="flex-1" onClick={() => setStep(3)} disabled={!form.nom || !form.cni || !form.telephone}>Continuer</Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3">
            <h3 className="font-semibold">Type de licence et zone</h3>
            <RadioGroup value={form.typeLicence} onValueChange={(v) => setForm({ ...form, typeLicence: v })} className="space-y-2">
              {types.map((t) => (
                <label key={t.id} htmlFor={t.id} className={`flex items-center gap-3 rounded-lg border-2 p-3 cursor-pointer ${form.typeLicence === t.id ? "border-primary" : "border-border"}`}>
                  <RadioGroupItem value={t.id} id={t.id} />
                  <div className="flex-1">
                    <p className="font-medium text-sm">{t.label}</p>
                    <p className="text-xs text-muted-foreground">Validité : {t.duration}</p>
                  </div>
                  <Badge variant="secondary">{t.fee.toLocaleString()} FCFA</Badge>
                </label>
              ))}
            </RadioGroup>

            <div>
              <Label>Zone de pêche principale *</Label>
              <Select value={form.zone} onValueChange={(v) => setForm({ ...form, zone: v })}>
                <SelectTrigger className="bg-white"><SelectValue placeholder="Sélectionnez une zone" /></SelectTrigger>
                <SelectContent>{zones.map((z) => <SelectItem key={z} value={z}>{z}</SelectItem>)}</SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div><Label>Nom de l'embarcation *</Label><Input value={form.nomBateau} onChange={(e) => setForm({ ...form, nomBateau: e.target.value })} className="bg-white" /></div>
              <div><Label>N° immatriculation *</Label><Input value={form.immatriculation} onChange={(e) => setForm({ ...form, immatriculation: e.target.value })} className="bg-white" /></div>
              <div><Label>Longueur (m)</Label><Input type="number" value={form.longueur} onChange={(e) => setForm({ ...form, longueur: e.target.value })} className="bg-white" /></div>
              <div><Label>Capacité (T)</Label><Input type="number" value={form.capacite} onChange={(e) => setForm({ ...form, capacite: e.target.value })} className="bg-white" /></div>
            </div>

            <div><Label>Espèces ciblées</Label><Textarea value={form.especes} onChange={(e) => setForm({ ...form, especes: e.target.value })} placeholder="Ex: Sardinelle, Thiof, Dorade..." className="bg-white" /></div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(2)}>Retour</Button>
              <Button className="flex-1" onClick={() => setStep(4)} disabled={!form.zone || !form.immatriculation}>Continuer</Button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-3">
            <h3 className="font-semibold">Pièces justificatives à téléverser</h3>
            {["Copie CNI recto-verso", "Certificat médical d'aptitude (< 6 mois)", "Attestation formation sécurité (OMI N1)", "Carte grise / immatriculation embarcation", "Attestation d'assurance RC", "Quitus fiscal", "Photo d'identité"].map((doc) => (
              <div key={doc} className="flex items-center gap-2 rounded-lg border border-dashed border-border p-2.5 hover:bg-muted/50 cursor-pointer">
                <Upload className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm flex-1">{doc}</span>
                <Badge variant="outline" className="text-[10px]">PDF/JPG · max 5Mo</Badge>
              </div>
            ))}

            <div className="rounded-lg bg-primary/5 border border-primary/20 p-3 flex items-start gap-2">
              <FileCheck className="h-5 w-5 text-primary mt-0.5" />
              <div className="text-xs">
                <p className="font-semibold">Frais de dossier : {selectedType?.fee.toLocaleString()} FCFA</p>
                <p className="text-muted-foreground">Paiement par Orange Money, Wave ou virement DGCPT après validation administrative.</p>
              </div>
            </div>

            <div className="rounded-lg bg-amber-50 border border-amber-200 p-2.5 flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5" />
              <p className="text-xs text-amber-900">
                Dossier transmis automatiquement à la DPM. Délai d'instruction : 15 jours ouvrés. Convocation possible au bureau régional.
              </p>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(3)}>Retour</Button>
              <Button className="flex-1" onClick={submit}>Soumettre la demande</Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
