import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScanEye, Camera, Award, Sparkles, ThermometerSun, Droplets, Eye, Upload } from "lucide-react";

const analyses = [
  { id: "AN-2401", lot: "L-101 Sardinelle", fraicheur: 94, classe: "A+", couleur: "Brillant rouge vif", odeur: "Marine fraîche", oeil: "Clair convexe", img: "https://images.unsplash.com/photo-1535596010585-ce8b7e74f6db?w=400&q=80" },
  { id: "AN-2402", lot: "L-102 Maquereau", fraicheur: 71, classe: "B", couleur: "Légèrement terne", odeur: "Marine légère", oeil: "Légèrement opaque", img: "https://images.unsplash.com/photo-1544943910-4c1dc44aab44?w=400&q=80" },
  { id: "AN-2403", lot: "L-103 Thiof", fraicheur: 88, classe: "A", couleur: "Rouge frais", odeur: "Iodée", oeil: "Bombé clair", img: "https://images.unsplash.com/photo-1611171711912-e3e8b6c19b85?w=400&q=80" },
];

const classColor = (c: string) => c.startsWith("A+") ? "bg-emerald-600" : c.startsWith("A") ? "bg-emerald-500" : c.startsWith("B") ? "bg-amber-500" : "bg-red-500";

export default function AnalyseQualiteIA() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-sky-50">
      <div className="container mx-auto px-4 py-6">
        <div className="rounded-3xl bg-gradient-to-r from-violet-700 via-purple-700 to-sky-700 p-6 md:p-10 mb-6 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1518709594023-6eab9bab7b23?w=1600&q=80')", backgroundSize: "cover" }} />
          <div className="relative z-10">
            <Badge className="mb-3 bg-white/20 text-white border-white/30"><Sparkles className="h-3 w-3 mr-1" />Computer Vision</Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center gap-3"><ScanEye className="h-8 w-8" /> Analyse Qualité IA</h1>
            <p className="text-white/90 max-w-2xl">Détection automatique de la fraîcheur par caméra : analyse couleur, œil, branchies. Classification A+/A/B/C en temps réel.</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-4 mb-6">
          <Card className="bg-white lg:col-span-1">
            <CardHeader><CardTitle className="flex items-center gap-2"><Camera className="h-5 w-5" /> Scanner</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="aspect-square rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 border-2 border-dashed flex flex-col items-center justify-center text-center p-4">
                <Eye className="h-12 w-12 text-violet-500 mb-2" />
                <p className="text-sm font-medium">Pointez la caméra sur le poisson</p>
                <p className="text-xs text-muted-foreground mt-1">L'IA analyse en 2.3s</p>
              </div>
              <Button className="w-full bg-violet-600 hover:bg-violet-700"><Upload className="h-4 w-4 mr-2" />Lancer l'analyse</Button>
              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="rounded-lg bg-violet-50 p-2"><p className="text-xs text-violet-700">Précision</p><p className="font-bold">97.8%</p></div>
                <div className="rounded-lg bg-sky-50 p-2"><p className="text-xs text-sky-700">Analyses/jour</p><p className="font-bold">1 240</p></div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white lg:col-span-2">
            <CardHeader><CardTitle className="flex items-center gap-2"><Award className="h-5 w-5" /> Analyses récentes</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {analyses.map((a) => (
                <div key={a.id} className="rounded-lg border p-3 grid md:grid-cols-[80px_1fr_auto] gap-3 items-center">
                  <img src={a.img} alt={a.lot} className="w-20 h-20 rounded-lg object-cover" />
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold text-sm">{a.lot}</p>
                      <span className="text-xs text-muted-foreground">{a.id}</span>
                    </div>
                    <Progress value={a.fraicheur} className="h-2 mb-2" />
                    <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Droplets className="h-3 w-3" />{a.couleur}</span>
                      <span className="flex items-center gap-1"><ThermometerSun className="h-3 w-3" />{a.odeur}</span>
                      <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{a.oeil}</span>
                    </div>
                  </div>
                  <div className="text-center">
                    <Badge className={`${classColor(a.classe)} text-white text-lg px-3 py-1`}>{a.classe}</Badge>
                    <p className="text-xs mt-1 font-bold">{a.fraicheur}%</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
