import { useEffect } from "react";
import { motion } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigationMode } from "@/contexts/NavigationModeContext";
import { useNavBadges } from "@/hooks/useNavBadges";
import { Rocket } from "lucide-react";

export default function FloatingActionButton() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { openLauncher, launcherOpen } = useNavigationMode();
  const badges = useNavBadges();
  const total = Object.values(badges).reduce((a, b) => a + b, 0);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openLauncher();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [openLauncher]);

  if (!user) return null;
  if (["/connexion", "/register", "/"].includes(location.pathname)) return null;
  if (launcherOpen) return null;

  return (
    <motion.button
      onClick={openLauncher}
      title="Ouvrir la navigation (Ctrl+K)"
      className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-xl hover:shadow-2xl"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      animate={{ y: [0, -4, 0] }}
      transition={{ y: { repeat: Infinity, duration: 2.4, ease: "easeInOut" } }}
    >
      <Rocket className="h-6 w-6" />
      {total > 0 ? (
        <span
          onClick={(e) => { e.stopPropagation(); navigate("/alertes"); }}
          title="Voir le centre d'alertes"
          className="absolute -top-1 -right-1 min-w-[22px] h-5 px-1 flex items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground shadow-lg ring-2 ring-background cursor-pointer hover:scale-110 transition-transform"
        >
          {total > 99 ? "99+" : total}
        </span>
      ) : (
        <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
          ⌘K
        </span>
      )}
    </motion.button>
  );
}
