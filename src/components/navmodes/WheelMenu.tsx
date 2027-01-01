import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
import { useVisibleModules } from "@/contexts/NavigationModeContext";
import { useNavBadges } from "@/hooks/useNavBadges";

const ITEM_H = 60;

export function WheelMenu({ onSelect }: { onSelect: () => void }) {
  const navigate = useNavigate();
  const [active, setActive] = useState(0);
  const items = useVisibleModules();
  const badges = useNavBadges();

  const move = (dir: number) => setActive((a) => (a + dir + items.length) % items.length);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    move(e.deltaY > 0 ? 1 : -1);
  };

  return (
    <div className="relative flex items-center justify-center w-full h-full">
      <div className="relative w-80">
        <button onClick={() => move(-1)} className="absolute left-1/2 -translate-x-1/2 -top-2 z-10 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white">
          <ChevronUp />
        </button>

        <div
          onWheel={handleWheel}
          className="relative h-[300px] overflow-hidden touch-none"
          style={{
            maskImage: "linear-gradient(to bottom, transparent 0%, black 35%, black 65%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 35%, black 65%, transparent 100%)",
          }}
        >
          {/* Selection band */}
          <div className="absolute left-2 right-2 top-1/2 -translate-y-1/2 h-[60px] rounded-xl border-2 border-white/40 bg-white/5 pointer-events-none" />

          <motion.div
            animate={{ y: -active * ITEM_H + 120 }}
            transition={{ type: "spring", stiffness: 280, damping: 30 }}
            className="absolute inset-x-0"
          >
            {items.map((m, i) => {
              const dist = Math.abs(i - active);
              return (
                <button
                  key={m.id}
                  onClick={() => {
                    if (i === active) {
                      onSelect();
                      navigate(m.to);
                    } else setActive(i);
                  }}
                  className="w-full flex items-center gap-3 px-6 text-white"
                  style={{
                    height: ITEM_H,
                    opacity: 1 - dist * 0.25,
                    transform: `scale(${1 - dist * 0.08})`,
                  }}
                >
                  <span className="text-2xl">{m.emoji}</span>
                  <span className="text-lg font-semibold flex-1 text-left">{m.label}</span>
                  {badges[m.id] ? (
                    <span className="min-w-[20px] h-5 px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center">
                      {badges[m.id] > 99 ? "99+" : badges[m.id]}
                    </span>
                  ) : null}
                  {i === active && <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">↵</span>}
                </button>
              );
            })}
          </motion.div>
        </div>

        <button onClick={() => move(1)} className="absolute left-1/2 -translate-x-1/2 -bottom-2 z-10 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white">
          <ChevronDown />
        </button>
      </div>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs text-white/60">
        Molette / flèches pour faire défiler
      </div>
    </div>
  );
}
