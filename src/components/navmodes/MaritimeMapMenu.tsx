import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useVisibleModules } from "@/contexts/NavigationModeContext";
import { useNavBadges } from "@/hooks/useNavBadges";
import { NavBadge } from "./Badge";

// Approximate map positions of Senegalese fishing ports (relative %)
const PORTS = [
  { id: "saint-louis", name: "Saint-Louis", x: 22, y: 12 },
  { id: "dakar", name: "Dakar", x: 14, y: 42 },
  { id: "rufisque", name: "Rufisque", x: 28, y: 46 },
  { id: "mbour", name: "Mbour", x: 26, y: 60 },
  { id: "joal", name: "Joal-Fadiouth", x: 32, y: 68 },
  { id: "kaolack", name: "Kaolack", x: 50, y: 58 },
  { id: "ziguinchor", name: "Ziguinchor", x: 38, y: 88 },
  { id: "cap-skirring", name: "Cap-Skirring", x: 22, y: 86 },
];

export function MaritimeMapMenu({ onSelect }: { onSelect: () => void }) {
  const navigate = useNavigate();
  const items = useVisibleModules();
  const badges = useNavBadges();

  return (
    <div className="flex items-center justify-center w-full h-full p-4">
      <div className="relative w-full max-w-5xl h-full grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-4">
        {/* Map */}
        <div className="relative rounded-3xl bg-gradient-to-b from-sky-700/40 to-blue-900/60 border border-white/15 overflow-hidden">
          {/* Coast/ocean decor */}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full opacity-30">
            <path d="M0,10 Q15,20 18,40 T22,70 Q28,82 38,92 L100,100 L100,0 L0,0 Z" fill="hsl(45 80% 75%)" />
          </svg>
          <div className="absolute top-3 left-3 text-white/80 text-xs font-bold tracking-wider uppercase">
            🌍 Carte du Sénégal — cliquez un port
          </div>
          {PORTS.map((p, i) => (
            <motion.button
              key={p.id}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: i * 0.05, type: "spring" }}
              whileHover={{ scale: 1.3 }}
              onClick={() => { onSelect(); navigate("/reseau-regional"); }}
              className="absolute -translate-x-1/2 -translate-y-1/2 group"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
            >
              <div className="relative flex flex-col items-center">
                <span className="w-3 h-3 rounded-full bg-amber-400 ring-2 ring-white shadow-lg animate-pulse" />
                <span className="mt-1 text-[10px] font-bold text-white bg-slate-900/70 px-1.5 py-0.5 rounded">
                  {p.name}
                </span>
              </div>
            </motion.button>
          ))}
        </div>

        {/* Modules grid alongside */}
        <div className="bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 p-4 overflow-y-auto">
          <div className="text-white/80 text-xs font-bold uppercase tracking-wider mb-3">Modules</div>
          <div className="grid grid-cols-2 gap-2">
            {items.map((m, i) => (
              <motion.button
                key={m.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                whileHover={{ scale: 1.04 }}
                onClick={() => { onSelect(); navigate(m.to); }}
                className={`relative p-3 rounded-2xl bg-gradient-to-br ${m.gradient} text-white text-left shadow-lg`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{m.emoji}</span>
                  <span className="text-xs font-bold">{m.label}</span>
                </div>
                <NavBadge count={badges[m.id]} />
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
