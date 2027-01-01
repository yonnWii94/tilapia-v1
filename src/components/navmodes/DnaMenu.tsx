import { memo } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useVisibleModules } from "@/contexts/NavigationModeContext";
import { useNavBadges } from "@/hooks/useNavBadges";

/** Double hélice ADN — pure CSS/Framer pour rester fluide. */
function DnaMenuImpl({ onSelect }: { onSelect: () => void }) {
  const navigate = useNavigate();
  const modules = useVisibleModules();
  const badges = useNavBadges();

  const H = 560;
  const step = modules.length > 0 ? H / (modules.length + 1) : H;

  return (
    <div className="w-full h-full flex items-center justify-center overflow-hidden">
      <div className="relative" style={{ width: 360, height: H }}>
        {/* Backbone lines */}
        <svg className="absolute inset-0" width="360" height={H} viewBox={`0 0 360 ${H}`} fill="none">
          <defs>
            <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#22d3ee" />
              <stop offset="1" stopColor="#8b5cf6" />
            </linearGradient>
          </defs>
          {Array.from({ length: 60 }).map((_, i) => {
            const y = (i / 60) * H;
            const phase = (i / 60) * Math.PI * 4;
            const x1 = 180 + Math.sin(phase) * 100;
            const x2 = 180 - Math.sin(phase) * 100;
            return <line key={i} x1={x1} y1={y} x2={x2} y2={y} stroke="url(#g1)" strokeWidth="1" opacity="0.35" />;
          })}
        </svg>

        {modules.map((m, i) => {
          const y = step * (i + 1);
          const phase = (y / H) * Math.PI * 4;
          const x = 180 + Math.sin(phase) * 100;
          const count = badges[m.id] || 0;
          return (
            <motion.button
              key={m.id}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ scale: 1.2, zIndex: 10 }}
              onClick={() => { onSelect(); navigate(m.to); }}
              style={{ position: "absolute", left: x - 24, top: y - 24 }}
              className={`w-12 h-12 rounded-full bg-gradient-to-br ${m.gradient} text-white shadow-lg flex items-center justify-center relative`}
              title={m.label}
            >
              <span className="text-xl">{m.emoji}</span>
              {count > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-4 px-1 rounded-full bg-destructive text-[9px] font-bold text-destructive-foreground flex items-center justify-center">
                  {count > 9 ? "9+" : count}
                </span>
              )}
              <span className="absolute left-14 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-white/90 whitespace-nowrap bg-black/40 px-1.5 rounded">
                {m.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

export const DnaMenu = memo(DnaMenuImpl);
