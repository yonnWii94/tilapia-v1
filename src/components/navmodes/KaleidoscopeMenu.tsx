import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useVisibleModules } from "@/contexts/NavigationModeContext";
import { useAuth } from "@/contexts/AuthContext";
import { useNavBadges } from "@/hooks/useNavBadges";
import { NavBadge } from "./Badge";

export function KaleidoscopeMenu({ onSelect }: { onSelect: () => void }) {
  const navigate = useNavigate();
  const items = useVisibleModules();
  const { user } = useAuth();
  const badges = useNavBadges();
  const radius = 220;

  return (
    <div className="relative flex items-center justify-center w-full h-full overflow-hidden">
      {/* Rotating background — kaleidoscope effect */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
      >
        <div
          className="w-[800px] h-[800px] rounded-full blur-3xl"
          style={{ background: "conic-gradient(from 0deg, hsl(290 80% 60% / 0.25), hsl(190 80% 60% / 0.25), hsl(45 90% 65% / 0.25), hsl(290 80% 60% / 0.25))" }}
        />
      </motion.div>
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
      >
        <div className="w-[600px] h-[600px] rounded-full border-2 border-dashed border-white/15" />
      </motion.div>

      {/* Rotating module ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
        className="relative"
        style={{ width: 520, height: 520 }}
      >
        {items.map((m, i) => {
          const angle = (i / items.length) * Math.PI * 2;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          return (
            <motion.button
              key={m.id}
              whileHover={{ scale: 1.25 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => { onSelect(); navigate(m.to); }}
              className={`absolute left-1/2 top-1/2 -ml-10 -mt-10 w-20 h-20 rounded-full bg-gradient-to-br ${m.gradient} text-white shadow-2xl ring-2 ring-white/30 flex flex-col items-center justify-center`}
              style={{ left: `calc(50% + ${x}px)`, top: `calc(50% + ${y}px)` }}
            >
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
                className="flex flex-col items-center"
              >
                <span className="text-xl">{m.emoji}</span>
                <span className="text-[9px] font-bold mt-0.5">{m.label}</span>
              </motion.div>
              <NavBadge count={badges[m.id]} />
            </motion.button>
          );
        })}
      </motion.div>

      {/* Central user node */}
      <div className="absolute w-32 h-32 rounded-full bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-2xl flex items-center justify-center ring-4 ring-white/30">
        <div className="text-center">
          <div className="text-3xl font-bold">{user?.name?.[0] || "U"}</div>
          <div className="text-[9px] uppercase tracking-wider opacity-80">{user?.role}</div>
        </div>
      </div>
    </div>
  );
}
