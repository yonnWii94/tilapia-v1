import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useVisibleModules } from "@/contexts/NavigationModeContext";
import { useAuth } from "@/contexts/AuthContext";
import { useNavBadges } from "@/hooks/useNavBadges";
import { NavBadge } from "./Badge";

export function RadialMenu({ onSelect }: { onSelect: () => void }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const badges = useNavBadges();
  const items = useVisibleModules().slice(0, 8);
  const radius = 200;

  return (
    <div className="relative flex items-center justify-center w-full h-full">
      <div className="relative" style={{ width: 520, height: 520 }}>
        {items.map((m, i) => {
          const angle = (i / items.length) * Math.PI * 2 - Math.PI / 2;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          return (
            <motion.button
              key={m.id}
              initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
              animate={{ x, y, opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 + i * 0.05, type: "spring", stiffness: 180 }}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                onSelect();
                navigate(m.to);
              }}
              className={`absolute left-1/2 top-1/2 -ml-12 -mt-12 w-24 h-24 rounded-2xl bg-gradient-to-br ${m.gradient} text-white shadow-2xl flex flex-col items-center justify-center`}
            >
              <m.icon className="h-6 w-6" />
              <span className="text-[10px] font-semibold mt-1">{m.label}</span>
              <NavBadge count={badges[m.id]} />
            </motion.button>
          );
        })}

        {/* Center avatar */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute left-1/2 top-1/2 -ml-14 -mt-14 w-28 h-28 rounded-full bg-gradient-to-br from-primary to-accent text-primary-foreground flex items-center justify-center shadow-2xl ring-4 ring-white/20"
        >
          <div className="text-center">
            <div className="text-2xl font-bold">{user?.name?.[0] || "U"}</div>
            <div className="text-[9px] uppercase tracking-wider opacity-80">{user?.role}</div>
          </div>
        </motion.div>

        {/* Decorative ring */}
        <div
          className="absolute left-1/2 top-1/2 rounded-full border border-dashed border-white/15"
          style={{ width: radius * 2, height: radius * 2, marginLeft: -radius, marginTop: -radius }}
        />
      </div>
    </div>
  );
}
