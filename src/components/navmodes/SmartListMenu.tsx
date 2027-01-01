import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { ChevronRight, Search } from "lucide-react";
import { useVisibleModules } from "@/contexts/NavigationModeContext";
import { useNavBadges } from "@/hooks/useNavBadges";

export function SmartListMenu({ onSelect }: { onSelect: () => void }) {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const badges = useNavBadges();
  const items = useVisibleModules().filter((m) =>
    m.label.toLowerCase().includes(q.toLowerCase()) || m.category.includes(q.toLowerCase())
  );

  return (
    <div className="flex items-center justify-center w-full h-full p-6">
      <div className="w-full max-w-md bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 overflow-hidden">
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-2">
            <Search className="h-4 w-4 text-white/60" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Rechercher un module..."
              className="flex-1 bg-transparent text-white text-sm placeholder:text-white/40 outline-none"
            />
          </div>
        </div>
        <div className="max-h-[420px] overflow-y-auto">
          {items.map((m, i) => (
            <motion.button
              key={m.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              onClick={() => {
                onSelect();
                navigate(m.to);
              }}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/10 transition-colors text-left border-b border-white/5"
            >
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${m.gradient} text-white shadow-md`}>
                <m.icon className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-semibold text-white">▶ {m.label}</div>
                <div className="text-[10px] uppercase tracking-wider text-white/50">{m.category}</div>
              </div>
              {badges[m.id] ? (
                <span className="min-w-[22px] h-5 px-1.5 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center mr-1">
                  {badges[m.id] > 99 ? "99+" : badges[m.id]}
                </span>
              ) : null}
              <ChevronRight className="h-4 w-4 text-white/40" />
            </motion.button>
          ))}
          {items.length === 0 && (
            <div className="p-8 text-center text-white/50 text-sm">Aucun module trouvé</div>
          )}
        </div>
      </div>
    </div>
  );
}
