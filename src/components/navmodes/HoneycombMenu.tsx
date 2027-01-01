import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useVisibleModules } from "@/contexts/NavigationModeContext";
import { NavBadge } from "./Badge";
import { useNavBadges as useBadges } from "@/hooks/useNavBadges";

const positions: { x: number; y: number }[] = [
  { x: 0, y: 0 },
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0.5, y: -1 },
  { x: -0.5, y: -1 },
  { x: 0.5, y: 1 },
  { x: -0.5, y: 1 },
  { x: 2, y: -1 },
  { x: -2, y: -1 },
  { x: 2, y: 1 },
  { x: -2, y: 1 },
  { x: 0, y: 2 },
];

const SIZE = 96;
const GAP = 12;

export function HoneycombMenu({ onSelect }: { onSelect: () => void }) {
  const navigate = useNavigate();
  const [zoom, setZoom] = useState(1);
  const items = useVisibleModules();
  const badges = useBadges();

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    setZoom((z) => Math.min(1.8, Math.max(0.5, z - e.deltaY * 0.001)));
  };

  return (
    <div onWheel={handleWheel} className="relative flex items-center justify-center w-full h-full overflow-hidden touch-none">
      <motion.div
        animate={{ scale: zoom }}
        transition={{ type: "spring", stiffness: 150, damping: 18 }}
        className="relative"
        style={{ width: 600, height: 600 }}
      >
        {items.slice(0, positions.length).map((m, i) => {
          const p = positions[i];
          const x = p.x * (SIZE + GAP);
          const y = p.y * (SIZE * 0.88 + GAP);
          return (
            <motion.button
              key={m.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.04, type: "spring", stiffness: 200 }}
              whileHover={{ scale: 1.18, zIndex: 10 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => { onSelect(); navigate(m.to); }}
              className={`absolute flex flex-col items-center justify-center rounded-full bg-gradient-to-br ${m.gradient} text-white shadow-2xl ring-2 ring-white/20 hover:ring-white/60 transition-all`}
              style={{
                width: SIZE,
                height: SIZE,
                left: `calc(50% - ${SIZE / 2}px + ${x}px)`,
                top: `calc(50% - ${SIZE / 2}px + ${y}px)`,
              }}
            >
              <span className="text-2xl">{m.emoji}</span>
              <span className="text-[10px] font-semibold mt-0.5 text-center leading-tight px-1">{m.label}</span>
              <NavBadge count={badges[m.id]} />
            </motion.button>
          );
        })}
      </motion.div>
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs text-white/60">
        Molette / pinch pour zoomer · {Math.round(zoom * 100)}%
      </div>
    </div>
  );
}
