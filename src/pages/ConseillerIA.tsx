import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useEcommerce } from "@/contexts/EcommerceContext";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Sparkles, ShoppingCart, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface Reco { summary: string; items: { productId: string; quantity: number; reason: string }[] }

const FN_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/recommend-products`;

export default function ConseillerIA() {
  const { user } = useAuth();
  const { products, addToCart } = useEcommerce();
  const storeKey = `conseiller_ia_${user?.id ?? "anon"}`;
  const saved = (() => { try { return JSON.parse(localStorage.getItem(storeKey) || "{}"); } catch { return {}; } })();
  const [budget, setBudget] = useState<number>(saved.budget ?? 25000);
  const [preferences, setPreferences] = useState<string>(saved.preferences ?? "");
  const [mealPlan, setMealPlan] = useState<string>(saved.mealPlan ?? "");
  const [reco, setReco] = useState<Reco | null>(saved.reco ?? null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(storeKey, JSON.stringify({ budget, preferences, mealPlan, reco }));
  }, [storeKey, budget, preferences, mealPlan, reco]);

  const run = async () => {
    setLoading(true); setError(null);
    try {
      const catalog = products.filter((p) => p.active && p.stockState !== "rupture").slice(0, 150).map((p) => ({
        id: p.id, name: p.name, species: p.species, category: p.category, price: p.price, unit: p.priceUnit, freshness: p.freshness, origin: p.origin,
      }));
      const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
      const res = await fetch(FN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: key },
        body: JSON.stringify({ budget, preferences, mealPlan, catalog }),
      });
      if (!res.ok || !res.body) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? "Recommandation impossible pour le moment.");
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = ""; let out = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n"); buf = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data:")) continue;
          const data = line.slice(5).trim();
          if (!data || data === "[DONE]") continue;
          try {
            const ev = JSON.parse(data);
            if (ev.type === "response.output_text.delta") out += ev.delta;
            if (ev.type === "response.failed" || ev.type === "error") throw new Error(ev.error?.message ?? "Échec de la recommandation");
          } catch (e) { if (e instanceof Error && e.message.startsWith("Échec")) throw e; }
        }
      }
      if (!out.trim()) throw new Error("Aucune recommandation reçue.");
      const parsed: Reco = JSON.parse(out);
      parsed.items = parsed.items.filter((i) => products.some((p) => p.id === i.productId));
      setReco(parsed);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
    } finally { setLoading(false); }
  };

  const total = reco?.items.reduce((s, i) => s + (products.find((p) => p.id === i.productId)?.price ?? 0) * i.quantity, 0) ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-3xl font-bold text-foreground"><Sparkles className="h-7 w-7 text-primary" /> Conseiller IA</h1>
        <p className="text-muted-foreground">Décrivez votre budget, vos goûts et vos repas : l'IA choisit les produits adaptés du catalogue.</p>
      </div>
      <Card>
        <CardContent className="grid gap-4 p-6 md:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="budget">Budget (FCFA)</Label>
            <Input id="budget" type="number" min={1000} step={500} value={budget} onChange={(e) => setBudget(Number(e.target.value))} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pref">Produits préférés</Label>
            <Textarea id="pref" value={preferences} onChange={(e) => setPreferences(e.target.value)} placeholder="Ex : thiof, crevettes, pas de mollusques" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="meal">Plan de repas</Label>
            <Textarea id="meal" value={mealPlan} onChange={(e) => setMealPlan(e.target.value)} placeholder="Ex : thiéboudienne pour 6 le dimanche, grillades 2 soirs" />
          </div>
          <Button onClick={run} disabled={loading} className="gap-2 md:col-span-3">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} {loading ? "Analyse en cours..." : "Obtenir mes recommandations"}
          </Button>
          {error && <p className="text-sm text-destructive md:col-span-3">{error}</p>}
        </CardContent>
      </Card>

      {reco && (
        <Card>
          <CardHeader>
            <CardTitle>Sélection proposée · {total.toLocaleString()} FCFA</CardTitle>
            <p className="text-sm text-muted-foreground">{reco.summary}</p>
          </CardHeader>
          <CardContent className="space-y-3">
            {reco.items.map((i) => {
              const p = products.find((x) => x.id === i.productId)!;
              return (
                <div key={i.productId} className="flex items-center gap-3 rounded border p-3">
                  <Link to={`/ecom/produit/${p.id}`}><img src={p.images[0]} alt={p.name} className="h-16 w-16 rounded object-cover" /></Link>
                  <div className="flex-1">
                    <Link to={`/ecom/produit/${p.id}`} className="font-semibold hover:text-primary">{p.name}</Link>
                    <p className="text-sm text-muted-foreground">{i.reason}</p>
                    <p className="text-sm">{i.quantity} × {p.price.toLocaleString()} {p.priceUnit}</p>
                  </div>
                  <Button size="sm" variant="outline" className="gap-1" onClick={() => addToCart(p.id, Math.max(1, Math.round(i.quantity)))}><ShoppingCart className="h-3 w-3" /> Ajouter</Button>
                </div>
              );
            })}
            <Button className="w-full" onClick={() => { reco.items.forEach((i) => addToCart(i.productId, Math.max(1, Math.round(i.quantity)))); toast.success("Sélection ajoutée au panier"); }}>Tout ajouter au panier</Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
