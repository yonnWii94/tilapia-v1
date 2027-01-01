import { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { NotificationCenter } from "@/components/notifications/NotificationCenter";
import { UserProfileDialog } from "./UserProfileDialog";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft, ChevronRight, ChevronDown, LogOut, Anchor, Menu, X, ChevronsUpDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import type { NavGroup } from "./profileNavItems";

interface SidebarLayoutProps {
  title: string;
  subtitle?: string;
  groups: NavGroup[];
}

export default function SidebarLayout({ title, subtitle, groups }: SidebarLayoutProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useIsMobile();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  // Détermine quels groupes sont ouverts par défaut (celui qui contient la route active)
  const initialOpen = () => {
    const state: Record<string, boolean> = {};
    groups.forEach((g) => {
      const containsActive = g.items.some((it) =>
        it.to === "/dashboard" ? location.pathname === it.to : location.pathname.startsWith(it.to)
      );
      state[g.id] = g.defaultOpen || containsActive;
    });
    return state;
  };
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(initialOpen);

  const toggleGroup = (id: string) =>
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));

  const handleLogout = () => { logout(); navigate("/connexion"); };
  const isActive = (path: string) => path === "/dashboard" ? location.pathname === path : location.pathname.startsWith(path);

  const handleNav = (to: string) => {
    navigate(to);
    if (isMobile) setMobileOpen(false);
  };

  const sidebarWidth = isMobile ? 280 : isCollapsed ? 64 : 260;
  const showLabels = !isCollapsed || isMobile;

  const SidebarContent = () => (
    <>
      <div className="flex items-center gap-2.5 border-b border-border px-3 py-4">
        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
          <Anchor className="h-4 w-4" />
        </div>
        {showLabels && (
          <div className="overflow-hidden flex-1 min-w-0">
            <p className="text-sm font-bold text-foreground truncate">{title}</p>
            {subtitle && <p className="text-[10px] text-muted-foreground truncate">{subtitle}</p>}
          </div>
        )}
        {isMobile && (
          <button onClick={() => setMobileOpen(false)} className="ml-auto p-1">
            <X className="h-5 w-5 text-muted-foreground" />
          </button>
        )}
      </div>

      <ScrollArea className="flex-1 px-2 py-3 [&_[data-radix-scroll-area-viewport]]:max-h-[calc(100vh-11rem)]">
        <nav className="space-y-1">
          {groups.map((grp) => {
            const isOpen = openGroups[grp.id];
            const GroupIcon = grp.icon;
            const hasActive = grp.items.some((it) => isActive(it.to));

            // En mode collapsed (desktop), on n'affiche que les icônes des items à plat
            if (!showLabels) {
              return (
                <div key={grp.id} className="space-y-0.5">
                  {grp.items.map((item) => (
                    <button
                      key={item.to}
                      onClick={() => handleNav(item.to)}
                      title={item.label}
                      className={cn(
                        "w-full flex items-center justify-center p-2 rounded-lg transition-all",
                        isActive(item.to)
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      <item.icon className="h-4 w-4" />
                    </button>
                  ))}
                </div>
              );
            }

            return (
              <div key={grp.id}>
                <button
                  onClick={() => toggleGroup(grp.id)}
                  className={cn(
                    "w-full flex items-center gap-2 px-2.5 py-2 rounded-lg transition-colors",
                    hasActive ? "text-primary" : "text-foreground hover:bg-muted/60"
                  )}
                >
                  <GroupIcon className="h-4 w-4 flex-shrink-0" />
                  <span className="text-xs font-semibold uppercase tracking-wide flex-1 text-left truncate">{grp.label}</span>
                  <motion.div animate={{ rotate: isOpen ? 0 : -90 }} transition={{ duration: 0.15 }}>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </motion.div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="ml-2 pl-2 border-l border-border space-y-0.5 py-1">
                        {grp.items.map((item) => {
                          const active = isActive(item.to);
                          return (
                            <button
                              key={item.to}
                              onClick={() => handleNav(item.to)}
                              className={cn(
                                "w-full flex items-center gap-2 px-2 py-1.5 rounded-md transition-all text-left",
                                active
                                  ? "bg-primary text-primary-foreground shadow-sm"
                                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
                              )}
                            >
                              <item.icon className="h-3.5 w-3.5 flex-shrink-0" />
                              <span className="text-xs font-medium truncate flex-1">{item.label}</span>
                              {item.badge && (
                                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[9px] font-semibold text-destructive-foreground">
                                  {item.badge}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </nav>
        <ScrollBar orientation="vertical" />
      </ScrollArea>

      <button
        type="button"
        onClick={() => setProfileOpen(true)}
        className="border-t border-border px-3 py-3 hover:bg-muted/60 transition-colors text-left group"
        title="Voir / modifier mon profil"
      >
        <div className="flex items-center gap-2.5">
          <Avatar className="h-8 w-8 flex-shrink-0 ring-2 ring-transparent group-hover:ring-primary/40 transition-all">
            <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
              {user?.name?.charAt(0) || "U"}
            </AvatarFallback>
          </Avatar>
          {showLabels && (
            <>
              <div className="overflow-hidden flex-1 min-w-0">
                <p className="text-xs font-medium text-foreground truncate">{user?.name}</p>
                <p className="text-[10px] text-muted-foreground truncate">
                  {user?.status || user?.company}
                </p>
              </div>
              <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
            </>
          )}
        </div>
      </button>
    </>
  );

  return (
    <div className="flex min-h-screen w-full bg-background">
      <AnimatePresence>
        {isMobile && mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {isMobile ? (
        <AnimatePresence>
          {mobileOpen && (
            <motion.aside
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-border bg-card shadow-xl"
            >
              <SidebarContent />
            </motion.aside>
          )}
        </AnimatePresence>
      ) : (
        <motion.aside
          animate={{ width: sidebarWidth }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
          className="relative flex flex-col border-r border-border bg-card"
        >
          <SidebarContent />
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="absolute -right-3 top-16 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-background shadow-md hover:bg-muted z-10"
          >
            {isCollapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
          </button>
        </motion.aside>
      )}

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-12 items-center justify-between gap-3 border-b border-border px-4">
          <div className="flex items-center gap-2">
            {isMobile && (
              <button onClick={() => setMobileOpen(true)} className="p-1.5 rounded-lg hover:bg-muted">
                <Menu className="h-5 w-5 text-foreground" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <NotificationCenter />
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-1.5 text-muted-foreground text-xs">
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Déconnexion</span>
            </Button>
          </div>
        </header>

        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>

      <UserProfileDialog open={profileOpen} onOpenChange={setProfileOpen} />
    </div>
  );
}
