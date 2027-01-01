import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Sparkles, Check, ChevronRight, Grid3x3 } from "lucide-react";
import { useNavigationMode, type NavMode } from "@/contexts/NavigationModeContext";
import { useAuth } from "@/contexts/AuthContext";
import { modulesForRole } from "@/data/navModules";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

// Mode suggestions per role
const RECOMMEND: Record<string, { mode: NavMode; reason: string }> = {
  pecheur: { mode: "honeycomb", reason: "Tactile et rapide pour mobile en mer" },
  mareyeur: { mode: "carousel", reason: "Cartes premium pour le marché" },
  chef_quai: { mode: "port3d", reason: "Vue immersive du port et du quai" },
  expert: { mode: "list", reason: "Liste claire pour les analyses" },
  usine: { mode: "cell", reason: "Dashboard cellulaire optimisé" },
  hotel: { mode: "carousel", reason: "Parcours catalogue fluide" },
  marches: { mode: "wheel", reason: "Sélection rapide sur mobile" },
  entreprise: { mode: "kaleidoscope", reason: "Vision 360° de vos activités" },
  erp: { mode: "list", reason: "Productivité et lisibilité maximales" },
};

export function OnboardingTour() {
  const { user } = useAuth();
  const { onboardingDone, setOnboardingDone, setMode, setEnabledModuleIds } = useNavigationMode();
  const [step, setStep] = useState(0);
  const [skipped, setSkipped] = useState(false);

  if (!user || onboardingDone || skipped) return null;

  const reco = RECOMMEND[user.role] || { mode: "honeycomb" as NavMode, reason: "Mode par défaut équilibré" };
  const roleModules = modulesForRole(user.role);

  const finish = () => {
    setMode(reco.mode);
    setEnabledModuleIds(roleModules.map((m) => m.id));
    setOnboardingDone(true);
    toast.success("Configuration appliquée — bienvenue !");
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          className="bg-gradient-to-br from-slate-900 to-blue-950 text-white rounded-3xl border border-white/15 max-w-lg w-full p-6 shadow-2xl"
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="font-bold">Bienvenue, {user.name} 👋</div>
              <div className="text-xs text-white/60 uppercase tracking-wider">Configurez votre navigation</div>
            </div>
          </div>

          {step === 0 && (
            <div className="space-y-3">
              <h2 className="text-xl font-bold">Étape 1 — Votre profil</h2>
              <p className="text-sm text-white/70">
                Vous êtes <span className="font-bold text-white">{user.role}</span>. Nous allons adapter
                l'interface à votre métier.
              </p>
              <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                <div className="text-xs text-white/60 mb-1">Modules recommandés ({roleModules.length})</div>
                <div className="flex flex-wrap gap-1">
                  {roleModules.map((m) => (
                    <span key={m.id} className="text-xs bg-white/10 rounded-full px-2 py-0.5">
                      {m.emoji} {m.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-3">
              <h2 className="text-xl font-bold">Étape 2 — Mode de menu suggéré</h2>
              <div className="rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/40 p-4">
                <div className="flex items-center gap-2 font-bold text-lg capitalize">
                  <Grid3x3 className="h-5 w-5" /> {reco.mode}
                </div>
                <p className="text-sm text-white/80 mt-1">{reco.reason}</p>
              </div>
              <p className="text-xs text-white/60">
                Vous pourrez changer de mode à tout moment via le bouton 🚀 ou Ctrl/Cmd + K.
              </p>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <h2 className="text-xl font-bold">Étape 3 — Tout est prêt !</h2>
              <ul className="text-sm text-white/80 space-y-2">
                <li className="flex items-start gap-2"><Check className="h-4 w-4 text-emerald-400 mt-0.5" /> Mode <b>{reco.mode}</b> activé</li>
                <li className="flex items-start gap-2"><Check className="h-4 w-4 text-emerald-400 mt-0.5" /> {roleModules.length} modules activés selon votre profil</li>
                <li className="flex items-start gap-2"><Check className="h-4 w-4 text-emerald-400 mt-0.5" /> Badges temps réel actifs (alertes, ventes, paiements)</li>
                <li className="flex items-start gap-2"><Check className="h-4 w-4 text-emerald-400 mt-0.5" /> Préférences enregistrées pour vos prochaines connexions</li>
              </ul>
            </div>
          )}

          <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/10">
            <button
              onClick={() => setSkipped(true)}
              className="text-xs text-white/50 hover:text-white"
            >
              Ignorer
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xs text-white/60">{step + 1} / 3</span>
              {step < 2 ? (
                <Button size="sm" onClick={() => setStep(step + 1)} className="gap-1">
                  Suivant <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              ) : (
                <Button size="sm" onClick={finish} className="gap-1">
                  Commencer <Check className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
