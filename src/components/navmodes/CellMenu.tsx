import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useVisibleModules } from "@/contexts/NavigationModeContext";
import { useNavBadges } from "@/hooks/useNavBadges";
import { NavBadge } from "./Badge";

// Honeycomb (cell) grid — flat hexagons in rows
const COLS = 3;
const HEX_W = 130;
const HEX_H = 150;
const ROW_OFFSET = HEX_W / 2;
const ROW_GAP = HEX_H * 0.78;

export function CellMenu({ onSelect }: { onSelect: () => void }) {
  const navigate = useNavigate();
  const items = useVisibleModules();
  const badges = useNavBadges();

  const rows: typeof items[] = [];
  for (let i = 0; i < items.length; i += COLS) rows.push(items.slice(i, i + COLS));

  return (
    <div className="flex items-center justify-center w-full h-full overflow-auto p-6">
      <div className="flex flex-col items-center">
        {rows.map((row, r) => (
          <div
            key={r}
            className="flex"
            style={{ marginTop: r === 0 ? 0 : ROW_GAP - HEX_H, marginLeft: r % 2 ? ROW_OFFSET : 0 }}
          >
            {row.map((m, i) => (
              <motion.button
                key={m.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: (r * COLS + i) * 0.04, type: "spring", stiffness: 180 }}
                whileHover={{ scale: 1.08, zIndex: 5 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { onSelect(); navigate(m.to); }}
                className={`relative bg-gradient-to-br ${m.gradient} text-white shadow-xl ring-2 ring-white/20 hover:ring-white/60 flex flex-col items-center justify-center`}
                style={{
                  width: HEX_W,
                  height: HEX_H,
                  clipPath: "polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%)",
                  marginLeft: i === 0 ? 0 : -2,
                }}
              >
                <span className="text-3xl mb-1">{m.emoji}</span>
                <span className="text-xs font-bold text-center px-2 leading-tight">⬡ {m.label}</span>
                <NavBadge count={badges[m.id]} className="top-3 right-6" />
              </motion.button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
