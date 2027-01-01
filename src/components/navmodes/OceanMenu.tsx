import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useVisibleModules } from "@/contexts/NavigationModeContext";
import { useNavBadges } from "@/hooks/useNavBadges";
import { NavBadge } from "./Badge";

export function OceanMenu({ onSelect }: { onSelect: () => void }) {
  const navigate = useNavigate();
  const items = useVisibleModules();
  const badges = useNavBadges();

  // Spread items along a virtual ocean (random-ish but deterministic by index)
  const positions = items.map((_, i) => {
    const cols = 4;
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = 12 + col * 22 + (row % 2 ? 5 : 0);
    const y = 18 + row * 24;
    return { x, y, delay: i * 0.05 };
  });

  return (
    <div
      className="relative flex items-center justify-center w-full h-full overflow-hidden"
      style={{
        background:
          "linear-gradient(to bottom, hsl(210 70% 18%) 0%, hsl(200 80% 35%) 60%, hsl(195 85% 50%) 100%)",
      }}
    >
      {/* Animated waves */}
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          animate={{ x: ["-10%", "0%", "-10%"] }}
          transition={{ duration: 8 + i * 2, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-x-0 h-32 opacity-20"
          style={{
            top: `${30 + i * 20}%`,
            background: `radial-gradient(ellipse at center, hsl(${190 + i * 10} 80% 70%) 0%, transparent 60%)`,
          }}
        />
      ))}

      {/* Floating boat icon */}
      <motion.div
        animate={{ y: [-6, 6, -6] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[10%] left-1/2 -translate-x-1/2 text-5xl drop-shadow-2xl"
      >
        🛳️
      </motion.div>

      {items.map((m, i) => {
        const p = positions[i];
        return (
          <motion.button
            key={m.id}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1, y: [0, -8, 0] }}
            transition={{
              scale: { delay: p.delay, type: "spring" },
              opacity: { delay: p.delay },
              y: { duration: 3 + (i % 3), repeat: Infinity, ease: "easeInOut", delay: i * 0.2 },
            }}
            whileHover={{ scale: 1.18 }}
            onClick={() => { onSelect(); navigate(m.to); }}
            className={`absolute w-20 h-20 rounded-full bg-gradient-to-br ${m.gradient} text-white shadow-2xl ring-2 ring-white/40 flex flex-col items-center justify-center`}
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
          >
            <span className="text-2xl">{m.emoji}</span>
            <span className="text-[9px] font-bold mt-0.5">{m.label}</span>
            <NavBadge count={badges[m.id]} />
            {/* ripple */}
            <span className="absolute inset-0 rounded-full ring-2 ring-white/30 animate-ping" />
          </motion.button>
        );
      })}

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/80 text-xs font-bold">
        🌊 Modules flottants — cliquez pour ouvrir
      </div>
    </div>
  );
}
