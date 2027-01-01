import { memo, useMemo } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useVisibleModules } from "@/contexts/NavigationModeContext";
import { useNavBadges } from "@/hooks/useNavBadges";

const DISTRICTS = [
  { id: "peche", label: "Quartier Pêche", emoji: "🎣", color: "from-cyan-500 to-blue-500", cats: ["core"], modules: ["peche", "carte", "equip"] },
  { id: "commerce", label: "Quartier Commerce", emoji: "🛒", color: "from-emerald-500 to-green-600", cats: [], modules: ["marche"] },
  { id: "industrie", label: "Quartier Industrie", emoji: "🏭", color: "from-slate-500 to-zinc-700", cats: [], modules: ["usines", "logistique", "stocks"] },
  { id: "recherche", label: "Quartier Recherche", emoji: "🔬", color: "from-fuchsia-500 to-pink-600", cats: [], modules: ["ia", "analytics"] },
  { id: "admin", label: "Quartier Administration", emoji: "🏛️", color: "from-amber-500 to-orange-600", cats: [], modules: ["formation", "innov", "talents"] },
];

function SmartCityMenuImpl({ onSelect }: { onSelect: () => void }) {
  const navigate = useNavigate();
  const modules = useVisibleModules();
  const badges = useNavBadges();

  const byDistrict = useMemo(() => {
    return DISTRICTS.map((d) => ({
      ...d,
      items: modules.filter((m) => d.modules.includes(m.id)),
      count: d.modules.reduce((s, id) => s + (badges[id] || 0), 0),
    })).filter((d) => d.items.length > 0);
  }, [modules, badges]);

  return (
    <div className="w-full h-full overflow-y-auto p-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-white/80 text-center mb-4">
          <div className="text-xs uppercase tracking-widest">Ville halieutique</div>
          <div className="text-lg font-bold">Choisissez un quartier</div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {byDistrict.map((d, i) => (
            <motion.div
              key={d.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`relative rounded-3xl bg-gradient-to-br ${d.color} p-4 shadow-2xl overflow-hidden`}
            >
              {/* Faux buildings */}
              <div className="absolute bottom-0 inset-x-0 flex items-end justify-around opacity-30">
                {[40, 60, 30, 50, 70, 45].map((h, k) => (
                  <div key={k} className="w-4 bg-black/40" style={{ height: `${h}px` }} />
                ))}
              </div>
              <div className="relative">
                <div className="flex items-center justify-between">
                  <span className="text-4xl">{d.emoji}</span>
                  {d.count > 0 && (
                    <span className="min-w-[22px] h-6 px-2 rounded-full bg-white text-destructive text-[11px] font-bold flex items-center justify-center">{d.count}</span>
                  )}
                </div>
                <div className="text-white font-bold text-lg mt-2">{d.label}</div>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {d.items.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => { onSelect(); navigate(m.to); }}
                      className="bg-white/20 hover:bg-white/30 backdrop-blur text-white text-[11px] px-2.5 py-1 rounded-full font-medium"
                    >
                      {m.emoji} {m.label}
                      {badges[m.id] > 0 && <span className="ml-1 bg-destructive rounded-full px-1">{badges[m.id]}</span>}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

export const SmartCityMenu = memo(SmartCityMenuImpl);
