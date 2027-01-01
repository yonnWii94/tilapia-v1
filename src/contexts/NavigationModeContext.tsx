import { createContext, useContext, useEffect, useState, ReactNode, useCallback, useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { NAV_MODULES, modulesForRole } from "@/data/navModules";

export type NavMode =
  | "honeycomb"
  | "radial"
  | "carousel"
  | "wheel"
  | "list"
  | "cell"
  | "kaleidoscope"
  | "maritime"
  | "port3d"
  | "ocean"
  | "constellation"
  | "adaptive"
  | "fps"
  | "smartcity"
  | "dna"
  | "twin";

interface UserPrefs {
  mode: NavMode;
  enabledModuleIds: string[];
  onboardingDone: boolean;
}

interface NavigationModeContextType {
  mode: NavMode;
  setMode: (m: NavMode) => void;
  launcherOpen: boolean;
  openLauncher: () => void;
  closeLauncher: () => void;
  enabledModuleIds: string[];
  setEnabledModuleIds: (ids: string[]) => void;
  toggleModule: (id: string) => void;
  onboardingDone: boolean;
  setOnboardingDone: (v: boolean) => void;
  resetOnboarding: () => void;
}

const Ctx = createContext<NavigationModeContextType | undefined>(undefined);
const STORAGE_KEY = "nav_prefs_v2";

function loadAll(): Record<string, UserPrefs> {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); } catch { return {}; }
}
function saveAll(all: Record<string, UserPrefs>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
}

export function NavigationModeProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const key = user?.id || "_anon";

  const defaultEnabled = useMemo(
    () => modulesForRole(user?.role).map((m) => m.id),
    [user?.role]
  );

  const [prefs, setPrefs] = useState<UserPrefs>(() => {
    const all = loadAll();
    return (
      all[key] || {
        mode: "honeycomb",
        enabledModuleIds: defaultEnabled,
        onboardingDone: false,
      }
    );
  });
  const [launcherOpen, setLauncherOpen] = useState(false);

  // Reload prefs when user changes
  useEffect(() => {
    const all = loadAll();
    setPrefs(
      all[key] || {
        mode: "honeycomb",
        enabledModuleIds: defaultEnabled,
        onboardingDone: false,
      }
    );
  }, [key, defaultEnabled]);

  // Persist on every change
  useEffect(() => {
    const all = loadAll();
    all[key] = prefs;
    saveAll(all);
  }, [key, prefs]);

  const update = useCallback((p: Partial<UserPrefs>) => setPrefs((cur) => ({ ...cur, ...p })), []);

  return (
    <Ctx.Provider
      value={{
        mode: prefs.mode,
        setMode: (m) => update({ mode: m }),
        launcherOpen,
        openLauncher: () => setLauncherOpen(true),
        closeLauncher: () => setLauncherOpen(false),
        enabledModuleIds: prefs.enabledModuleIds,
        setEnabledModuleIds: (ids) => update({ enabledModuleIds: ids }),
        toggleModule: (id) =>
          update({
            enabledModuleIds: prefs.enabledModuleIds.includes(id)
              ? prefs.enabledModuleIds.filter((x) => x !== id)
              : [...prefs.enabledModuleIds, id],
          }),
        onboardingDone: prefs.onboardingDone,
        setOnboardingDone: (v) => update({ onboardingDone: v }),
        resetOnboarding: () => update({ onboardingDone: false }),
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useNavigationMode() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useNavigationMode must be used within NavigationModeProvider");
  return c;
}

/** Returns the modules currently visible for the user, respecting role + enabled list. */
export function useVisibleModules() {
  const { user } = useAuth();
  const { enabledModuleIds } = useNavigationMode();
  return useMemo(() => {
    const base = modulesForRole(user?.role);
    const set = new Set(enabledModuleIds);
    const filtered = base.filter((m) => set.has(m.id));
    return filtered.length ? filtered : base; // fallback if user disabled all
  }, [user?.role, enabledModuleIds]);
}

export { NAV_MODULES };
