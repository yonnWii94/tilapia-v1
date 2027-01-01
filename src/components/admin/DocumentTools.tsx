import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { FileText, ScanText, PenLine, Download, Loader2, CheckCircle2 } from "lucide-react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import Tesseract from "tesseract.js";
import { toast } from "sonner";

export function DocumentTools() {
  // --- PDF generation (pdf-lib) ---
  const [pdfTitre, setPdfTitre] = useState("Attestation administrative");
  const [pdfCorps, setPdfCorps] = useState("Le présent document atteste que le demandeur remplit les conditions requises selon la réglementation en vigueur du Ministère de la Pêche du Sénégal.");
  const [pdfLoading, setPdfLoading] = useState(false);

  const generatePdf = async () => {
    try {
      setPdfLoading(true);
      const doc = await PDFDocument.create();
      const page = doc.addPage([595, 842]);
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const bold = await doc.embedFont(StandardFonts.HelveticaBold);

      page.drawRectangle({ x: 0, y: 792, width: 595, height: 50, color: rgb(0.05, 0.25, 0.5) });
      page.drawText("République du Sénégal", { x: 40, y: 815, size: 14, font: bold, color: rgb(1, 1, 1) });
      page.drawText("Halieutique Sénégal — Administration", { x: 40, y: 798, size: 10, font, color: rgb(0.9, 0.9, 0.9) });

      page.drawText(pdfTitre, { x: 40, y: 740, size: 20, font: bold, color: rgb(0.05, 0.25, 0.5) });
      page.drawLine({ start: { x: 40, y: 730 }, end: { x: 555, y: 730 }, thickness: 1, color: rgb(0.05, 0.25, 0.5) });

      const lines = pdfCorps.match(/.{1,85}(\s|$)/g) ?? [pdfCorps];
      lines.forEach((l, i) => page.drawText(l.trim(), { x: 40, y: 700 - i * 18, size: 11, font, color: rgb(0.1, 0.1, 0.1) }));

      page.drawText(`Délivré le ${new Date().toLocaleDateString("fr-FR")}`, { x: 40, y: 100, size: 10, font });
      page.drawText("Signature autorisée : ____________________", { x: 40, y: 70, size: 10, font });
      page.drawText("Réf : DOC-" + Date.now().toString().slice(-8), { x: 40, y: 50, size: 9, font, color: rgb(0.5, 0.5, 0.5) });

      const bytes = await doc.save();
      const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${pdfTitre.replace(/\s+/g, "_")}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("PDF généré (pdf-lib)");
    } catch (e) {
      toast.error("Erreur génération PDF");
    } finally {
      setPdfLoading(false);
    }
  };

  // --- OCR (tesseract.js) ---
  const [ocrText, setOcrText] = useState("");
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrLoading, setOcrLoading] = useState(false);

  const runOcr = async (file: File) => {
    setOcrLoading(true);
    setOcrText("");
    setOcrProgress(0);
    try {
      const { data } = await Tesseract.recognize(file, "fra+eng", {
        logger: (m) => m.status === "recognizing text" && setOcrProgress(Math.round(m.progress * 100)),
      });
      setOcrText(data.text.trim());
      toast.success("Texte extrait via Tesseract");
    } catch {
      toast.error("OCR échoué");
    } finally {
      setOcrLoading(false);
    }
  };

  // --- DocuSign (envelope simulation) ---
  const [dsEmail, setDsEmail] = useState("");
  const [dsName, setDsName] = useState("");
  const [dsDoc, setDsDoc] = useState("Licence de pêche artisanale");
  const [envelope, setEnvelope] = useState<{ id: string; status: string; sentAt: string } | null>(null);

  const sendForSignature = async () => {
    if (!dsEmail.includes("@") || !dsName.trim()) {
      toast.error("Nom et email requis");
      return;
    }
    // Préparation d'enveloppe DocuSign (mock côté client — l'envoi réel passe par une edge function).
    const id = "ENV-" + Math.random().toString(36).slice(2, 10).toUpperCase();
    setEnvelope({ id, status: "Envoyée (sandbox)", sentAt: new Date().toLocaleString("fr-FR") });
    toast.success("Enveloppe DocuSign préparée pour " + dsName);
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {/* PDF */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <FileText className="h-5 w-5 text-primary" /> Génération PDF
            <Badge variant="secondary" className="ml-auto text-[10px]">pdf-lib</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label className="text-xs">Titre du document</Label>
            <Input value={pdfTitre} onChange={(e) => setPdfTitre(e.target.value)} maxLength={80} />
          </div>
          <div>
            <Label className="text-xs">Contenu</Label>
            <Textarea value={pdfCorps} onChange={(e) => setPdfCorps(e.target.value)} rows={4} maxLength={600} />
          </div>
          <Button onClick={generatePdf} disabled={pdfLoading} className="w-full">
            {pdfLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Download className="h-4 w-4 mr-2" />}
            Générer & télécharger
          </Button>
        </CardContent>
      </Card>

      {/* OCR */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ScanText className="h-5 w-5 text-primary" /> OCR Image → Texte
            <Badge variant="secondary" className="ml-auto text-[10px]">Tesseract</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input
            type="file"
            accept="image/*"
            onChange={(e) => e.target.files?.[0] && runOcr(e.target.files[0])}
            disabled={ocrLoading}
          />
          {ocrLoading && (
            <div className="space-y-1">
              <Progress value={ocrProgress} className="h-2" />
              <p className="text-xs text-muted-foreground">Reconnaissance en cours… {ocrProgress}%</p>
            </div>
          )}
          {ocrText && (
            <div>
              <Label className="text-xs">Texte extrait</Label>
              <Textarea value={ocrText} readOnly rows={6} className="font-mono text-xs" />
            </div>
          )}
        </CardContent>
      </Card>

      {/* DocuSign */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <PenLine className="h-5 w-5 text-primary" /> Signature électronique
            <Badge variant="secondary" className="ml-auto text-[10px]">DocuSign</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label className="text-xs">Document à signer</Label>
            <Input value={dsDoc} onChange={(e) => setDsDoc(e.target.value)} maxLength={100} />
          </div>
          <div>
            <Label className="text-xs">Signataire</Label>
            <Input value={dsName} onChange={(e) => setDsName(e.target.value)} placeholder="Nom complet" maxLength={80} />
          </div>
          <div>
            <Label className="text-xs">Email</Label>
            <Input type="email" value={dsEmail} onChange={(e) => setDsEmail(e.target.value)} placeholder="signataire@email.sn" />
          </div>
          <Button onClick={sendForSignature} className="w-full">
            <PenLine className="h-4 w-4 mr-2" /> Envoyer pour signature
          </Button>
          {envelope && (
            <div className="rounded-md border bg-muted/40 p-2 text-xs space-y-1">
              <div className="flex items-center gap-1 text-primary">
                <CheckCircle2 className="h-3 w-3" /> {envelope.status}
              </div>
              <div className="font-mono">{envelope.id}</div>
              <div className="text-muted-foreground">{envelope.sentAt}</div>
              <p className="text-[10px] text-muted-foreground">
                Pour l'envoi réel, configurez la clé API DocuSign côté serveur.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
