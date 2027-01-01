import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AdminDocForm } from "@/components/forms/AdminDocForm";
import { LicenceFishingForm } from "@/components/forms/LicenceFishingForm";
import { DocumentTools } from "@/components/admin/DocumentTools";
import { PaymentModal } from "@/components/payment/PaymentModal";
import { toast } from "sonner";
import {
  FileText, Download, Clock, CheckCircle, AlertTriangle, Search,
  Stamp, Ship, FileCheck, Briefcase, Plus, Eye, Award, Wrench, FileType, CreditCard,
} from "lucide-react";

function downloadDocAs(doc: { titre: string; ref: string; demandeur: string; statut: string; expiration: string }, format: "pdf" | "doc") {
  if (format === "pdf") {
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${doc.ref}</title><style>body{font-family:Arial;padding:30px}h1{color:#0ea5e9;border-bottom:2px solid #0ea5e9;padding-bottom:8px}table{width:100%;margin-top:20px}td{padding:8px;border-bottom:1px solid #eee}</style></head><body><h1>${doc.titre}</h1><table><tr><td><b>Référence</b></td><td>${doc.ref}</td></tr><tr><td><b>Demandeur</b></td><td>${doc.demandeur}</td></tr><tr><td><b>Statut</b></td><td>${doc.statut}</td></tr><tr><td><b>Expiration</b></td><td>${doc.expiration}</td></tr></table><p style="margin-top:40px;font-size:11px;color:#666">Halieutique Sénégal · ${new Date().toLocaleString("fr-FR")}</p></body></html>`;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `${doc.ref}.html`; a.click(); URL.revokeObjectURL(url);
  } else {
    const content = `${doc.titre}\n\nRéférence: ${doc.ref}\nDemandeur: ${doc.demandeur}\nStatut: ${doc.statut}\nExpiration: ${doc.expiration}\n\nHalieutique Sénégal - ${new Date().toLocaleString("fr-FR")}`;
    const blob = new Blob(["\ufeff", content], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `${doc.ref}.doc`; a.click(); URL.revokeObjectURL(url);
  }
  toast.success(`Téléchargement ${format.toUpperCase()} démarré`);
}


const documents = [
  { id: 1, type: "licence", titre: "Licence de pêche artisanale", ref: "LPA-2024-0847", statut: "valide", expiration: "31/12/2024", demandeur: "Coopérative Ndar" },
  { id: 2, type: "douane", titre: "Déclaration douanière export", ref: "DDE-2024-1234", statut: "en_cours", expiration: "—", demandeur: "Sénégal Seafood SA" },
  { id: 3, type: "contrat", titre: "Contrat de vente B2B", ref: "CVB-2024-0089", statut: "valide", expiration: "30/06/2025", demandeur: "Hôtel Teranga" },
  { id: 4, type: "licence", titre: "Autorisation zone protégée", ref: "AZP-2024-0023", statut: "expiré", expiration: "01/01/2024", demandeur: "Pirogue Thiof" },
  { id: 5, type: "douane", titre: "Certificat sanitaire export", ref: "CSE-2024-0567", statut: "en_cours", expiration: "—", demandeur: "Export Maritime" },
  { id: 6, type: "contrat", titre: "Convention coopérative-usine", ref: "CCU-2024-0012", statut: "valide", expiration: "31/12/2025", demandeur: "Coopérative Guet Ndar" },
];

const dossiers = [
  { id: 1, titre: "Renouvellement licence Coopérative Ndar", etapes: 5, etapeActuelle: 3, progression: 60, derniereMaj: "22/03/2024" },
  { id: 2, titre: "Demande subvention moteurs", etapes: 7, etapeActuelle: 2, progression: 28, derniereMaj: "20/03/2024" },
  { id: 3, titre: "Agrément sanitaire usine Thiaroye", etapes: 8, etapeActuelle: 6, progression: 75, derniereMaj: "21/03/2024" },
  { id: 4, titre: "Import équipement de pêche", etapes: 4, etapeActuelle: 4, progression: 100, derniereMaj: "19/03/2024" },
];

const templates = [
  { id: 1, nom: "Licence de pêche artisanale", icon: Ship, categorie: "Licence", apiMinistere: "DPM" },
  { id: 2, nom: "Déclaration douanière d'exportation", icon: Stamp, categorie: "Douane", apiMinistere: "Douanes" },
  { id: 3, nom: "Contrat de vente B2B", icon: Briefcase, categorie: "Contrat", apiMinistere: "—" },
  { id: 4, nom: "Certificat sanitaire d'export", icon: FileCheck, categorie: "Sanitaire", apiMinistere: "DITP" },
  { id: 5, nom: "Autorisation de pêche zone protégée", icon: FileText, categorie: "Licence", apiMinistere: "DPM" },
  { id: 6, nom: "Attestation de conformité produit", icon: CheckCircle, categorie: "Qualité", apiMinistere: "ASN" },
];

const statutColor = { valide: "default", en_cours: "secondary", expiré: "destructive" } as const;
const statutLabel = { valide: "Valide", en_cours: "En cours", expiré: "Expiré" };

export default function Administration() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showAdminForm, setShowAdminForm] = useState(false);
  const [showLicenceForm, setShowLicenceForm] = useState(false);
  const [detailDoc, setDetailDoc] = useState<typeof documents[number] | null>(null);
  const [payOpen, setPayOpen] = useState(false);
  const [licenceType, setLicenceType] = useState<{ amount: number; desc: string } | null>(null);

  const openLicencePayment = (type: "artisanale" | "industrielle" | "zone_protegee") => {
    const map = {
      artisanale: { amount: 25000, desc: "Frais de licence de pêche artisanale" },
      industrielle: { amount: 150000, desc: "Frais de licence de pêche industrielle" },
      zone_protegee: { amount: 75000, desc: "Autorisation zone protégée" },
    };
    setLicenceType(map[type]);
    setPayOpen(true);
  };


  const filteredDocs = documents.filter(
    (d) => d.titre.toLowerCase().includes(searchTerm.toLowerCase()) || d.ref.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 md:p-6 space-y-6 bg-white min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <FileText className="h-6 w-6 text-primary" /> Administration & Documents
          </h1>
          <p className="text-sm text-muted-foreground">Génération automatique et suivi de dossiers</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button onClick={() => openLicencePayment("artisanale")} variant="outline" className="gap-1.5">
            <CreditCard className="h-4 w-4" /> Payer licence artisanale (25 000 F)
          </Button>
          <Button onClick={() => openLicencePayment("industrielle")} variant="outline" className="gap-1.5">
            <CreditCard className="h-4 w-4" /> Licence industrielle (150 000 F)
          </Button>
          <Button onClick={() => setShowLicenceForm(true)} variant="outline" className="gap-1.5">
            <Award className="h-4 w-4" /> Demander licence pêche
          </Button>
          <Button onClick={() => setShowAdminForm(true)} className="gap-1.5">
            <Plus className="h-4 w-4" /> Nouveau document
          </Button>
        </div>
      </div>

      <AdminDocForm open={showAdminForm} onOpenChange={setShowAdminForm} />
      <LicenceFishingForm open={showLicenceForm} onOpenChange={setShowLicenceForm} />
      {licenceType && (
        <PaymentModal
          open={payOpen}
          onOpenChange={setPayOpen}
          amountFCFA={licenceType.amount}
          description={licenceType.desc}
          onSuccess={() => toast.success("Paiement validé · Licence en cours d'émission")}
        />
      )}




      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Documents actifs", value: "156", icon: FileText },
          { label: "En traitement", value: "12", icon: Clock },
          { label: "Expirés", value: "3", icon: AlertTriangle },
          { label: "API connectées", value: "4", icon: CheckCircle },
        ].map((kpi) => (
          <Card key={kpi.label}>
            <CardContent className="p-4 flex items-center gap-3">
              <kpi.icon className="h-7 w-7 text-primary" />
              <div><p className="text-xl font-bold text-foreground">{kpi.value}</p><p className="text-xs text-muted-foreground">{kpi.label}</p></div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="documents">
        <TabsList className="grid grid-cols-4 w-full">
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="dossiers">Suivi dossiers</TabsTrigger>
          <TabsTrigger value="generateur">Générateur</TabsTrigger>
          <TabsTrigger value="outils"><Wrench className="h-3 w-3 mr-1" /> Outils PDF/OCR/Signature</TabsTrigger>
        </TabsList>

        <TabsContent value="documents" className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Rechercher un document..." className="pl-9" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <div className="grid gap-3">
            {filteredDocs.map((doc) => (
              <Card key={doc.id} className="hover:border-primary transition">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="cursor-pointer flex-1" onClick={() => setDetailDoc(doc)}>
                    <p className="font-semibold text-foreground text-sm">{doc.titre}</p>
                    <p className="text-xs text-muted-foreground">{doc.ref} · {doc.demandeur}</p>
                    {doc.expiration !== "—" && <p className="text-[10px] text-muted-foreground">Expire: {doc.expiration}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={statutColor[doc.statut as keyof typeof statutColor]} className="text-[10px]">
                      {statutLabel[doc.statut as keyof typeof statutLabel]}
                    </Badge>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setDetailDoc(doc)} title="Détails"><Eye className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => downloadDocAs(doc, "pdf")} title="Télécharger PDF"><Download className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => downloadDocAs(doc, "doc")} title="Télécharger Word"><FileType className="h-4 w-4" /></Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>


        <TabsContent value="dossiers" className="space-y-3">
          {dossiers.map((d) => (
            <Card key={d.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-semibold text-foreground text-sm">{d.titre}</p>
                  <Button variant="ghost" size="sm" className="text-xs gap-1"><Eye className="h-3 w-3" /> Détails</Button>
                </div>
                <Progress value={d.progression} className="h-2 mb-1" />
                <div className="flex justify-between text-[10px] text-muted-foreground">
                  <span>Étape {d.etapeActuelle}/{d.etapes}</span>
                  <span>MAJ: {d.derniereMaj}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="generateur" className="space-y-3">
          <p className="text-sm text-muted-foreground">Sélectionnez un modèle pour générer automatiquement un document pré-rempli.</p>
          <div className="grid sm:grid-cols-2 gap-3">
            {templates.map((t) => (
              <Card key={t.id} className="cursor-pointer hover:border-primary transition-colors">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <t.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground text-sm truncate">{t.nom}</p>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-[10px]">{t.categorie}</Badge>
                      {t.apiMinistere !== "—" && <span className="text-[10px] text-primary">API {t.apiMinistere}</span>}
                    </div>
                  </div>
                  <Plus className="h-4 w-4 text-muted-foreground" />
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="outils" className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Outils intégrés : génération PDF (pdf-lib), reconnaissance de texte sur image (Tesseract OCR), et préparation d'enveloppes de signature électronique (DocuSign).
          </p>
          <DocumentTools />
        </TabsContent>
      </Tabs>

      <Dialog open={!!detailDoc} onOpenChange={(o) => !o && setDetailDoc(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{detailDoc?.titre}</DialogTitle></DialogHeader>
          {detailDoc && (
            <div className="space-y-2 text-sm">
              <div className="grid grid-cols-2 gap-2">
                <div><span className="text-muted-foreground">Référence:</span><br /><b>{detailDoc.ref}</b></div>
                <div><span className="text-muted-foreground">Demandeur:</span><br /><b>{detailDoc.demandeur}</b></div>
                <div><span className="text-muted-foreground">Statut:</span><br /><Badge>{statutLabel[detailDoc.statut as keyof typeof statutLabel]}</Badge></div>
                <div><span className="text-muted-foreground">Expiration:</span><br /><b>{detailDoc.expiration}</b></div>
              </div>
              <p className="text-xs text-muted-foreground pt-3 border-t">Document officiel généré par la plateforme. Téléchargeable en PDF ou Word.</p>
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => detailDoc && downloadDocAs(detailDoc, "doc")}><FileType className="h-4 w-4 mr-1" /> Word</Button>
            <Button onClick={() => detailDoc && downloadDocAs(detailDoc, "pdf")}><Download className="h-4 w-4 mr-1" /> PDF</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

