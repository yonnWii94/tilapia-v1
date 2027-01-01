import { motion } from "framer-motion";
import {
  Grid3x3, CircleDot, Layers, ListOrdered, ListTree, Check, Rocket,
  Hexagon, Sparkles, Map, Building2, Waves, RefreshCw,
  Star, Brain, Gamepad2, Building, Dna, UserCog, Boxes,
} from "lucide-react";
import { useNavigationMode, type NavMode } from "@/contexts/NavigationModeContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useAuth, type UserRole } from "@/contexts/AuthContext";
import { NAV_MODULES, modulesForRole } from "@/data/navModules";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

interface ModeOption {
  id: NavMode;
  label: string;
  desc: string;
  icon: typeof Grid3x3;
  bestFor: string[];
  recommendedFor: string[];
  preview: string;
}

const MODES: ModeOption[] = [
  { id: "honeycomb", label: "Apple Watch — Honeycomb", desc: "Bulles circulaires zoomables en nid d'abeille.", icon: Grid3x3, bestFor: ["Mobile", "Tactile"], recommendedFor: ["pecheur", "mareyeur"], preview: "🎣 🐟 🚛 🏭 📦" },
  { id: "radial", label: "Radial — Cercle", desc: "Modules en cercle autour de votre profil.", icon: CircleDot, bestFor: ["Mobile", "Accès rapide"], recommendedFor: ["chef_quai"], preview: "Centre = vous · orbite" },
  { id: "carousel", label: "Carrousel 3D", desc: "Cartes 3D type Vision Pro / Netflix.", icon: Layers, bestFor: ["Desktop", "Catalogue"], recommendedFor: ["hotel", "marches", "mareyeur"], preview: "Rotation 3D · premium" },
  { id: "wheel", label: "Rouleau (Wheel)", desc: "Sélecteur type iOS, fluide à la molette.", icon: ListOrdered, bestFor: ["Mobile"], recommendedFor: ["pecheur"], preview: "▲ Pêche · ▶ Logistique ◀" },
  { id: "list", label: "Liste intelligente", desc: "Liste avec recherche, claire et accessible.", icon: ListTree, bestFor: ["Débutants", "Admin"], recommendedFor: ["erp", "expert", "entreprise"], preview: "▶ Mes ventes · ▶ Mes stocks" },
  { id: "cell", label: "Cellulaire (Ruche)", desc: "Alvéoles hexagonales, dashboard principal optimisé.", icon: Hexagon, bestFor: ["Desktop", "Dashboard"], recommendedFor: ["usine", "erp"], preview: "⬡ Pêche · ⬡ Marché · ⬡ IA" },
  { id: "kaleidoscope", label: "Kaléidoscope", desc: "Modules en rotation autour d'un noyau, couleurs dynamiques.", icon: Sparkles, bestFor: ["Wow effect", "Desktop"], recommendedFor: ["entreprise"], preview: "🌈 Rotation · réflexions" },
  { id: "maritime", label: "Carte maritime", desc: "La navigation est une carte du Sénégal — chaque port est un bouton.", icon: Map, bestFor: ["Géographique", "Régions"], recommendedFor: ["chef_quai", "pecheur"], preview: "Saint-Louis · Dakar · Mbour" },
  { id: "port3d", label: "Port 3D", desc: "Navigation dans un port virtuel : usines, quai, chambre froide…", icon: Building2, bestFor: ["Immersif", "3D"], recommendedFor: ["chef_quai", "usine"], preview: "🏢 🏭 🎣 ❄️ 🚛" },
  { id: "ocean", label: "Océan interactif", desc: "Modules flottants sur l'eau, ambiance maritime.", icon: Waves, bestFor: ["Tablette", "Ludique"], recommendedFor: ["pecheur"], preview: "🛳️ 🐟 🌊 🚛 🤖" },
  { id: "constellation", label: "Constellation", desc: "Les modules deviennent des planètes autour de vous.", icon: Star, bestFor: ["Wow effect", "Desktop"], recommendedFor: ["expert", "entreprise"], preview: "🪐 orbite · étoiles" },
  { id: "adaptive", label: "IA Adaptatif", desc: "Le menu s'adapte à votre profil et à l'urgence des alertes.", icon: Brain, bestFor: ["Personnalisé", "Rapide"], recommendedFor: ["pecheur", "usine", "erp"], preview: "🧠 priorités du jour" },
  { id: "fps", label: "FPS / Jeu vidéo", desc: "Un monde 3D léger : quai, entrepôt, salle des enchères.", icon: Gamepad2, bestFor: ["Immersif", "Desktop"], recommendedFor: ["chef_quai"], preview: "🎮 déplacement 3D" },
  { id: "smartcity", label: "Smart City halieutique", desc: "Une ville virtuelle avec quartiers Pêche / Commerce / Industrie.", icon: Building, bestFor: ["Vue macro"], recommendedFor: ["erp", "entreprise"], preview: "🏙️ 5 quartiers" },
  { id: "dna", label: "ADN — Double hélice", desc: "Modules reliés en hélice pour montrer leurs relations.", icon: Dna, bestFor: ["Analytique"], recommendedFor: ["expert"], preview: "🧬 hélice animée" },
  { id: "twin", label: "Jumeau numérique 3D", desc: "Vrai rendu Three.js : bâtiments 3D, océan animé, orbite libre.", icon: Boxes, bestFor: ["Immersif", "Desktop", "Wow"], recommendedFor: ["erp", "chef_quai", "usine", "expert"], preview: "🏙️ Three.js · orbite 3D" },
];

const ROLES: { id: UserRole; label: string }[] = [
  { id: "pecheur", label: "Pêcheur" },
  { id: "mareyeur", label: "Mareyeur" },
  { id: "chef_quai", label: "Chef de quai" },
  { id: "expert", label: "Expert / Chercheur" },
  { id: "usine", label: "Usine / Transformation" },
  { id: "hotel", label: "Hôtel / Restaurant" },
  { id: "marches", label: "Marché" },
  { id: "entreprise", label: "Entreprise / Fournisseur" },
  { id: "erp", label: "Administration / ERP" },
];

export default function NavigationSettings() {
  const {
    mode, setMode, openLauncher,
    enabledModuleIds, toggleModule, setEnabledModuleIds,
    resetOnboarding,
  } = useNavigationMode();
  const { user, switchRole } = useAuth();

  const apply = (m: NavMode) => {
    setMode(m);
    toast.success(`Mode "${MODES.find((x) => x.id === m)?.label}" activé`);
  };

  const changeRole = (r: UserRole) => {
    switchRole(r);
    const ids = modulesForRole(r).map((m) => m.id);
    setEnabledModuleIds(ids);
    toast.success(`Profil "${ROLES.find((x) => x.id === r)?.label}" activé — ${ids.length} modules recalculés`);
  };

  const enableRoleDefaults = () => {
    const ids = modulesForRole(user?.role).map((m) => m.id);
    setEnabledModuleIds(ids);
    toast.success(`${ids.length} modules activés pour votre profil`);
  };

  const enableAll = () => {
    setEnabledModuleIds(NAV_MODULES.map((m) => m.id));
    toast.success("Tous les modules activés");
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Configuration de la navigation</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Choisissez votre mode de menu et les modules à afficher selon votre profil.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => { resetOnboarding(); toast.info("L'onboarding réapparaîtra"); }} className="gap-2">
            <RefreshCw className="h-4 w-4" /> Relancer l'onboarding
          </Button>
          <Button onClick={openLauncher} className="gap-2">
            <Rocket className="h-4 w-4" /> Tester le mode actuel
          </Button>
        </div>
      </div>

      {/* Profile switcher */}
      <Card className="p-5 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-primary/10 flex items-center justify-center">
              <UserCog className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="font-bold text-foreground">Changer de profil</h2>
              <p className="text-xs text-muted-foreground">Recalcule automatiquement les modules recommandés.</p>
            </div>
          </div>
          <div className="min-w-[240px]">
            <Select value={user?.role} onValueChange={(v) => changeRole(v as UserRole)}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner un profil" />
              </SelectTrigger>
              <SelectContent>
                {ROLES.map((r) => (
                  <SelectItem key={r.id} value={r.id}>{r.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* Modes grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {MODES.map((m, i) => {
          const active = mode === m.id;
          const recommended = user && m.recommendedFor.includes(user.role);
          return (
            <motion.div key={m.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <Card
                className={`p-5 cursor-pointer transition-all hover:shadow-lg relative overflow-hidden ${active ? "ring-2 ring-primary shadow-xl" : ""}`}
                onClick={() => apply(m.id)}
              >
                {recommended && (
                  <span className="absolute top-3 right-3 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-amber-500/15 text-amber-700">
                    Recommandé
                  </span>
                )}
                <div className="flex items-start gap-3 mb-3">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${
                    active ? "from-primary to-accent text-primary-foreground" : "from-muted to-muted/50 text-foreground"
                  }`}>
                    <m.icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-foreground leading-tight">{m.label}</h3>
                    {active && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary mt-1">
                        <Check className="h-3 w-3" /> Actif
                      </span>
                    )}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed mb-3">{m.desc}</p>
                <div className="text-[11px] font-mono bg-muted/50 rounded-lg p-2 text-foreground/80 mb-3 truncate">{m.preview}</div>
                <div className="flex flex-wrap gap-1">
                  {m.bestFor.map((b) => (
                    <span key={b} className="text-[10px] px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">{b}</span>
                  ))}
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Modules toggles */}
      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-bold text-foreground">Modules affichés dans le menu</h2>
            <p className="text-xs text-muted-foreground mt-1">
              {enabledModuleIds.length} / {NAV_MODULES.length} modules actifs. Filtrés automatiquement selon votre profil.
            </p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={enableRoleDefaults}>Profil ({user?.role})</Button>
            <Button size="sm" variant="outline" onClick={enableAll}>Tout activer</Button>
            <Button size="sm" variant="outline" onClick={() => setEnabledModuleIds([])}>Tout désactiver</Button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {NAV_MODULES.map((m) => {
            const on = enabledModuleIds.includes(m.id);
            const recommended = m.roles?.includes(user?.role as never);
            return (
              <div
                key={m.id}
                className={`flex items-center gap-3 p-3 rounded-xl border transition-colors ${
                  on ? "bg-primary/5 border-primary/30" : "bg-muted/30 border-border"
                }`}
              >
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br ${m.gradient} text-white shadow`}>
                  <span className="text-lg">{m.emoji}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-foreground truncate">{m.label}</div>
                  <div className="text-[10px] text-muted-foreground">
                    {recommended ? "★ Recommandé pour vous" : m.category}
                  </div>
                </div>
                <Switch checked={on} onCheckedChange={() => toggleModule(m.id)} />
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="p-5 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
        <h2 className="font-bold text-foreground mb-2">Comment ouvrir la navigation ?</h2>
        <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
          <li>Cliquez sur le bouton flottant 🚀 en bas à droite</li>
          <li>Ou utilisez le raccourci clavier <kbd className="px-1.5 py-0.5 bg-muted rounded text-foreground text-xs">Ctrl/Cmd + K</kbd></li>
          <li>Les badges rouges affichent les alertes temps réel (géofence, paiements, ventes)</li>
          <li>Vos préférences sont sauvegardées et restent valables après reconnexion</li>
        </ul>
      </Card>
    </div>
  );
}
