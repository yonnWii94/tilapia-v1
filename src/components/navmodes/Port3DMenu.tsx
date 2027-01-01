import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useNavBadges } from "@/hooks/useNavBadges";
import { NavBadge } from "./Badge";

interface Building {
  id: string;
  label: string;
  emoji: string;
  to: string;
  color: string;
  badgeId: string;
  x: number; // %
  y: number; // %
  w: number;
  h: number;
}

const BUILDINGS: Building[] = [
  { id: "admin", label: "Administration", emoji: "🏢", to: "/administration", color: "from-slate-500 to-slate-700", badgeId: "analytics", x: 8, y: 30, w: 16, h: 36 },
  { id: "usine", label: "Usines", emoji: "🏭", to: "/industries", color: "from-zinc-500 to-zinc-700", badgeId: "usines", x: 28, y: 22, w: 18, h: 44 },
  { id: "quai", label: "Quai de pêche", emoji: "🎣", to: "/vms", color: "from-cyan-500 to-blue-600", badgeId: "peche", x: 50, y: 38, w: 18, h: 28 },
  { id: "froid", label: "Chambre froide", emoji: "❄️", to: "/ressources-quai", color: "from-sky-400 to-cyan-600", badgeId: "stocks", x: 70, y: 30, w: 16, h: 36 },
  { id: "logi", label: "Logistique", emoji: "🚛", to: "/logistique", color: "from-orange-500 to-amber-600", badgeId: "logistique", x: 88, y: 36, w: 10, h: 30 },
  { id: "marche", label: "Marché", emoji: "💰", to: "/marketplace", color: "from-emerald-500 to-green-700", badgeId: "marche", x: 38, y: 70, w: 24, h: 22 },
];

export function Port3DMenu({ onSelect }: { onSelect: () => void }) {
  const navigate = useNavigate();
  const badges = useNavBadges();

  return (
    <div className="flex items-center justify-center w-full h-full p-4">
      <div
        className="relative w-full max-w-5xl aspect-[16/9] rounded-3xl border border-white/15 overflow-hidden"
        style={{
          background:
            "linear-gradient(to bottom, hsl(210 60% 25%) 0%, hsl(200 70% 40%) 55%, hsl(45 70% 70%) 55%, hsl(40 60% 60%) 100%)",
          perspective: "1000px",
        }}
      >
        {/* Sun */}
        <div className="absolute top-6 right-12 w-20 h-20 rounded-full bg-yellow-300/70 blur-xl" />
        {/* Sea waves */}
        <div className="absolute top-[45%] left-0 right-0 h-2 bg-white/20 blur-sm animate-pulse" />

        {BUILDINGS.map((b, i) => (
          <motion.button
            key={b.id}
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i * 0.08, type: "spring" }}
            whileHover={{ scale: 1.06, y: -4 }}
            onClick={() => { onSelect(); navigate(b.to); }}
            className={`absolute bg-gradient-to-b ${b.color} text-white shadow-2xl rounded-t-lg ring-1 ring-white/30 flex flex-col items-center justify-end pb-2 group`}
            style={{
              left: `${b.x}%`,
              bottom: `${100 - b.y - b.h}%`,
              width: `${b.w}%`,
              height: `${b.h}%`,
              transform: "rotateX(8deg)",
              transformOrigin: "bottom center",
            }}
          >
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <span className="text-2xl drop-shadow-lg">{b.emoji}</span>
              <NavBadge count={badges[b.badgeId]} />
            </div>
            <span className="text-[10px] font-bold text-center px-1 leading-tight bg-black/30 rounded px-1.5 py-0.5">
              {b.label}
            </span>
          </motion.button>
        ))}

        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-white/80 text-xs font-bold">
          🚢 Port virtuel — cliquez un bâtiment
        </div>
      </div>
    </div>
  );
}
