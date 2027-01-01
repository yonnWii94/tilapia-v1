import { memo } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useVisibleModules } from "@/contexts/NavigationModeContext";
import { useNavBadges } from "@/hooks/useNavBadges";
import { useAuth } from "@/contexts/AuthContext";

function ConstellationMenuImpl({ onSelect }: { onSelect: () => void }) {
  const navigate = useNavigate();
  const modules = useVisibleModules();
  const badges = useNavBadges();
  const { user } = useAuth();

  const R1 = 130;
  const R2 = 220;

  return (
    <div className="relative flex items-center justify-center w-full h-full overflow-hidden">
      {/* Stars background (CSS only) */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(255,255,255,0.15),transparent_40%),radial-gradient(circle_at_80%_70%,rgba(120,200,255,0.15),transparent_40%)]" />
      <div className="absolute inset-0" style={{
        backgroundImage: "radial-gradient(1px 1px at 20% 30%, #fff, transparent), radial-gradient(1px 1px at 60% 80%, #fff, transparent), radial-gradient(1px 1px at 40% 60%, #fff, transparent), radial-gradient(1px 1px at 80% 20%, #fff, transparent)",
        backgroundSize: "200px 200px",
        opacity: 0.6,
      }} />

      <motion.div
        className="relative"
        style={{ width: 500, height: 500 }}
        animate={{ rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
      >
        {/* Center = user */}
        <div className="absolute inset-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full bg-gradient-to-br from-primary to-accent shadow-[0_0_60px_rgba(59,130,246,0.6)] flex items-center justify-center text-white text-2xl font-bold">
          {user?.name?.[0] || "★"}
        </div>

        {modules.map((m, i) => {
          const ring = i < 5 ? R1 : R2;
          const idxInRing = i < 5 ? i : i - 5;
          const total = i < 5 ? Math.min(5, modules.length) : Math.max(1, modules.length - 5);
          const angle = (idxInRing / total) * Math.PI * 2;
          const x = Math.cos(angle) * ring;
          const y = Math.sin(angle) * ring;
          const count = badges[m.id] || 0;
          return (
            <motion.button
              key={m.id}
              onClick={() => { onSelect(); navigate(m.to); }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{ x, y }}
              whileHover={{ scale: 1.2 }}
              animate={{ rotate: -360 }}
              transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
            >
              <div className={`relative w-16 h-16 rounded-full bg-gradient-to-br ${m.gradient} text-white flex items-center justify-center shadow-[0_0_25px_rgba(255,255,255,0.35)]`}>
                <span className="text-2xl">{m.emoji}</span>
                {count > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground flex items-center justify-center">
                    {count > 99 ? "99+" : count}
                  </span>
                )}
              </div>
              <div className="text-[10px] text-white/80 text-center mt-1 font-semibold">{m.label}</div>
            </motion.button>
          );
        })}
      </motion.div>
    </div>
  );
}

export const ConstellationMenu = memo(ConstellationMenuImpl);
