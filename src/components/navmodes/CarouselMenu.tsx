import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useVisibleModules } from "@/contexts/NavigationModeContext";
import { useNavBadges } from "@/hooks/useNavBadges";
import { NavBadge } from "./Badge";

export function CarouselMenu({ onSelect }: { onSelect: () => void }) {
  const navigate = useNavigate();
  const [active, setActive] = useState(0);
  const items = useVisibleModules();
  const badges = useNavBadges();

  const next = () => setActive((a) => (a + 1) % items.length);
  const prev = () => setActive((a) => (a - 1 + items.length) % items.length);

  return (
    <div className="relative flex items-center justify-center w-full h-full" style={{ perspective: 1200 }}>
      <button onClick={prev} className="absolute left-6 z-20 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white">
        <ChevronLeft />
      </button>
      <button onClick={next} className="absolute right-6 z-20 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white">
        <ChevronRight />
      </button>

      <div className="relative" style={{ width: 280, height: 360, transformStyle: "preserve-3d" }}>
        {items.map((m, i) => {
          let offset = i - active;
          if (offset > items.length / 2) offset -= items.length;
          if (offset < -items.length / 2) offset += items.length;
          const abs = Math.abs(offset);
          if (abs > 3) return null;
          return (
            <motion.button
              key={m.id}
              animate={{
                x: offset * 180,
                z: -abs * 220,
                rotateY: offset * -22,
                opacity: 1 - abs * 0.25,
                scale: 1 - abs * 0.08,
              }}
              transition={{ type: "spring", stiffness: 200, damping: 26 }}
              style={{ transformStyle: "preserve-3d", zIndex: 10 - abs }}
              onClick={() => {
                if (offset === 0) {
                  onSelect();
                  navigate(m.to);
                } else setActive(i);
              }}
              className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${m.gradient} text-white shadow-2xl flex flex-col items-center justify-center p-6 ring-2 ring-white/20`}
            >
              <span className="text-6xl mb-3">{m.emoji}</span>
              <m.icon className="h-8 w-8 mb-2" />
              <span className="text-xl font-bold">{m.label}</span>
              <span className="text-[10px] uppercase tracking-widest opacity-70 mt-1">{m.category}</span>
              {offset === 0 && (
                <span className="absolute bottom-4 text-xs bg-white/20 px-3 py-1 rounded-full">
                  Cliquer pour ouvrir
                </span>
              )}
              <NavBadge count={badges[m.id]} />
            </motion.button>
          );
        })}
      </div>

      <div className="absolute bottom-6 flex gap-1.5">
        {items.map((_, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            className={`h-1.5 rounded-full transition-all ${i === active ? "w-8 bg-white" : "w-1.5 bg-white/30"}`}
          />
        ))}
      </div>
    </div>
  );
}
