import { memo, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useVisibleModules } from "@/contexts/NavigationModeContext";
import { useNavBadges } from "@/hooks/useNavBadges";

/** Faux monde 3D en CSS (perspective) — léger, mobile-friendly, sans WebGL. */
function FpsMenuImpl({ onSelect }: { onSelect: () => void }) {
  const navigate = useNavigate();
  const modules = useVisibleModules().slice(0, 8);
  const badges = useNavBadges();
  const [focus, setFocus] = useState(0);

  const cur = modules[focus];

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden">
      {/* Sol perspective */}
      <div className="absolute inset-0" style={{ perspective: "800px" }}>
        <div
          className="absolute left-1/2 -translate-x-1/2 top-[60%] w-[2000px] h-[600px] bg-[linear-gradient(to_bottom,rgba(56,189,248,0.25),rgba(2,6,23,0.9))]"
          style={{ transform: "rotateX(70deg)", backgroundSize: "60px 60px", backgroundImage: "linear-gradient(to right,rgba(56,189,248,0.25) 1px,transparent 1px),linear-gradient(to bottom,rgba(56,189,248,0.25) 1px,transparent 1px)" }}
        />
      </div>

      <div className="relative z-10 flex items-end gap-4 mb-8" style={{ perspective: "900px" }}>
        {modules.map((m, i) => {
          const rel = i - focus;
          const isCur = rel === 0;
          return (
            <motion.button
              key={m.id}
              onClick={() => setFocus(i)}
              onDoubleClick={() => { onSelect(); navigate(m.to); }}
              animate={{
                rotateY: rel * -18,
                x: rel * 60,
                z: isCur ? 60 : 0,
                scale: isCur ? 1.15 : 0.9,
                opacity: Math.abs(rel) > 3 ? 0.3 : 1,
              }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              className={`relative w-32 h-40 rounded-2xl bg-gradient-to-br ${m.gradient} shadow-2xl border-2 ${isCur ? "border-white" : "border-white/20"} flex flex-col items-center justify-center text-white`}
              style={{ transformStyle: "preserve-3d" }}
            >
              <span className="text-4xl">{m.emoji}</span>
              <div className="text-xs font-bold mt-2 px-2 text-center">{m.label}</div>
              {badges[m.id] > 0 && (
                <span className="absolute -top-2 -right-2 min-w-[22px] h-5 px-1.5 rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground flex items-center justify-center">{badges[m.id]}</span>
              )}
            </motion.button>
          );
        })}
      </div>

      <div className="relative z-10 bg-black/60 backdrop-blur-md text-white px-6 py-3 rounded-2xl border border-white/20 max-w-md text-center">
        <div className="text-xs uppercase tracking-widest text-cyan-300">Zone active</div>
        <div className="text-xl font-bold">{cur?.emoji} {cur?.label}</div>
        <div className="flex gap-2 justify-center mt-2">
          <button onClick={() => setFocus((f) => Math.max(0, f - 1))} className="px-3 py-1 rounded bg-white/10 text-xs">◀ Précédent</button>
          <button onClick={() => { onSelect(); navigate(cur.to); }} className="px-3 py-1 rounded bg-primary text-xs font-bold">Entrer ▶</button>
          <button onClick={() => setFocus((f) => Math.min(modules.length - 1, f + 1))} className="px-3 py-1 rounded bg-white/10 text-xs">Suivant ▶</button>
        </div>
      </div>
    </div>
  );
}

export const FpsMenu = memo(FpsMenuImpl);
