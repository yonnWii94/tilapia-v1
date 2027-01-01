import { memo, useMemo } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useVisibleModules } from "@/contexts/NavigationModeContext";
import { useNavBadges } from "@/hooks/useNavBadges";
import { Sparkles } from "lucide-react";

const ROLE_LABEL: Record<string, string> = {
  pecheur: "Pêcheur — Vos priorités du jour",
  mareyeur: "Mareyeur — Achats & revente",
  chef_quai: "Chef de quai — Opérations",
  expert: "Expert — Données & analyse",
  usine: "Usine — Production & stocks",
  hotel: "Hôtel — Approvisionnement",
  marches: "Marché — Ventes rapides",
  entreprise: "Entreprise — Performances",
  erp: "ERP — Vue globale",
};

function AdaptiveMenuImpl({ onSelect }: { onSelect: () => void }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const modules = useVisibleModules();
  const badges = useNavBadges();

  const sorted = useMemo(() => {
    return [...modules].sort((a, b) => (badges[b.id] || 0) - (badges[a.id] || 0));
  }, [modules, badges]);

  const primary = sorted.slice(0, 4);
  const rest = sorted.slice(4);

  return (
    <div className="w-full h-full overflow-y-auto p-6 flex items-start justify-center">
      <div className="w-full max-w-3xl">
        <div className="flex items-center gap-2 mb-6 text-white">
          <Sparkles className="h-5 w-5 text-amber-300" />
          <div>
            <div className="text-xs uppercase tracking-wider text-white/60">Menu IA adaptatif</div>
            <div className="font-bold">{ROLE_LABEL[user?.role || ""] || "Vos modules"}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          {primary.map((m, i) => {
            const count = badges[m.id] || 0;
            return (
              <motion.button
                key={m.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => { onSelect(); navigate(m.to); }}
                whileHover={{ scale: 1.02 }}
                className={`relative text-left rounded-2xl p-4 bg-gradient-to-br ${m.gradient} text-white shadow-lg`}
              >
                <span className="text-3xl">{m.emoji}</span>
                <div className="font-bold mt-2">{m.label}</div>
                <div className="text-[11px] opacity-80 mt-0.5">Suggéré pour vous</div>
                {count > 0 && (
                  <span className="absolute top-2 right-2 min-w-[22px] h-5 px-1.5 rounded-full bg-white text-destructive text-[10px] font-bold flex items-center justify-center">
                    {count}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {rest.map((m) => {
            const count = badges[m.id] || 0;
            return (
              <button
                key={m.id}
                onClick={() => { onSelect(); navigate(m.to); }}
                className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/10"
              >
                <span className="text-xl">{m.emoji}</span>
                <span className="flex-1 text-sm font-medium text-left">{m.label}</span>
                {count > 0 && (
                  <span className="min-w-[20px] h-5 px-1 rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground flex items-center justify-center">{count}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export const AdaptiveMenu = memo(AdaptiveMenuImpl);
