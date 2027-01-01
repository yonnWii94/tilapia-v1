import { AnimatePresence, motion } from "framer-motion";
import { X, Grid3x3, CircleDot, Layers, ListOrdered, ListTree, Settings, Hexagon, Sparkles, Map, Building2, Waves, Star, Brain, Gamepad2, Building, Dna, Boxes } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useNavigationMode, type NavMode } from "@/contexts/NavigationModeContext";
import { HoneycombMenu } from "./HoneycombMenu";
import { RadialMenu } from "./RadialMenu";
import { CarouselMenu } from "./CarouselMenu";
import { WheelMenu } from "./WheelMenu";
import { SmartListMenu } from "./SmartListMenu";
import { CellMenu } from "./CellMenu";
import { KaleidoscopeMenu } from "./KaleidoscopeMenu";
import { MaritimeMapMenu } from "./MaritimeMapMenu";
import { Port3DMenu } from "./Port3DMenu";
import { OceanMenu } from "./OceanMenu";
import { ConstellationMenu } from "./ConstellationMenu";
import { AdaptiveMenu } from "./AdaptiveMenu";
import { FpsMenu } from "./FpsMenu";
import { SmartCityMenu } from "./SmartCityMenu";
import { DnaMenu } from "./DnaMenu";
import { TwinMenu } from "./TwinMenu";
import { OnboardingTour } from "./OnboardingTour";

const MODE_TABS: { id: NavMode; label: string; icon: typeof Grid3x3 }[] = [
  { id: "honeycomb", label: "Honeycomb", icon: Grid3x3 },
  { id: "radial", label: "Radial", icon: CircleDot },
  { id: "carousel", label: "Carrousel 3D", icon: Layers },
  { id: "wheel", label: "Rouleau", icon: ListOrdered },
  { id: "list", label: "Liste", icon: ListTree },
  { id: "cell", label: "Ruche", icon: Hexagon },
  { id: "kaleidoscope", label: "Kaléidoscope", icon: Sparkles },
  { id: "maritime", label: "Carte maritime", icon: Map },
  { id: "port3d", label: "Port 3D", icon: Building2 },
  { id: "ocean", label: "Océan", icon: Waves },
  { id: "constellation", label: "Constellation", icon: Star },
  { id: "adaptive", label: "IA Adaptatif", icon: Brain },
  { id: "fps", label: "FPS / Jeu", icon: Gamepad2 },
  { id: "smartcity", label: "Smart City", icon: Building },
  { id: "dna", label: "ADN", icon: Dna },
  { id: "twin", label: "Jumeau 3D", icon: Boxes },
];

export function NavigationLauncher() {
  const { mode, setMode, launcherOpen, closeLauncher } = useNavigationMode();
  const navigate = useNavigate();

  const renderMode = () => {
    switch (mode) {
      case "honeycomb": return <HoneycombMenu onSelect={closeLauncher} />;
      case "radial": return <RadialMenu onSelect={closeLauncher} />;
      case "carousel": return <CarouselMenu onSelect={closeLauncher} />;
      case "wheel": return <WheelMenu onSelect={closeLauncher} />;
      case "list": return <SmartListMenu onSelect={closeLauncher} />;
      case "cell": return <CellMenu onSelect={closeLauncher} />;
      case "kaleidoscope": return <KaleidoscopeMenu onSelect={closeLauncher} />;
      case "maritime": return <MaritimeMapMenu onSelect={closeLauncher} />;
      case "port3d": return <Port3DMenu onSelect={closeLauncher} />;
      case "ocean": return <OceanMenu onSelect={closeLauncher} />;
      case "constellation": return <ConstellationMenu onSelect={closeLauncher} />;
      case "adaptive": return <AdaptiveMenu onSelect={closeLauncher} />;
      case "fps": return <FpsMenu onSelect={closeLauncher} />;
      case "smartcity": return <SmartCityMenu onSelect={closeLauncher} />;
      case "dna": return <DnaMenu onSelect={closeLauncher} />;
      case "twin": return <TwinMenu onSelect={closeLauncher} />;
    }
  };

  return (
    <>
      <OnboardingTour />
      <AnimatePresence>
        {launcherOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 backdrop-blur-xl"
          >
            <div className="absolute top-0 inset-x-0 flex items-center justify-between p-4 border-b border-white/10 z-10">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <Grid3x3 className="h-5 w-5 text-white" />
                </div>
                <div>
                  <div className="text-white font-bold text-sm">Navigation</div>
                  <div className="text-white/50 text-[10px] uppercase tracking-wider">Mode {mode}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { closeLauncher(); navigate("/parametres-navigation"); }}
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white"
                  title="Paramètres"
                >
                  <Settings className="h-4 w-4" />
                </button>
                <button onClick={closeLauncher} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="absolute top-20 inset-x-0 flex justify-center px-4 z-10">
              <div className="flex gap-1 bg-white/5 backdrop-blur-md rounded-2xl p-1 border border-white/10 overflow-x-auto max-w-full">
                {MODE_TABS.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setMode(t.id)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all whitespace-nowrap ${
                      mode === t.id ? "bg-white text-slate-900 shadow-lg" : "text-white/70 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <t.icon className="h-3.5 w-3.5" />
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <motion.div
              key={mode}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 pt-40 pb-6"
            >
              {renderMode()}
            </motion.div>

            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-blue-500/20 blur-3xl" />
              <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-cyan-500/20 blur-3xl" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
