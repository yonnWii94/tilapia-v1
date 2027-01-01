import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from "react";

export interface AuditEntry {
  id: string;
  ts: number;
  actor: string;
  domain: "rh" | "heritage" | "diamniadio" | "gps" | "livraison" | "recompense" | "parrainage" | "ambassadeur";
  action: string;
  target?: string;
  comment?: string;
}

interface Ctx {
  entries: AuditEntry[];
  log: (e: Omit<AuditEntry, "id" | "ts">) => void;
  clear: () => void;
}

const C = createContext<Ctx | null>(null);
const KEY = "halio.audit.v1";

export function AuditLogProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<AuditEntry[]>([]);

  useEffect(() => {
    try { const r = localStorage.getItem(KEY); if (r) setEntries(JSON.parse(r)); } catch {}
  }, []);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(entries.slice(0, 500))); } catch {} }, [entries]);

  const log = useCallback((e: Omit<AuditEntry, "id" | "ts">) => {
    setEntries(prev => [{ ...e, id: crypto.randomUUID(), ts: Date.now() }, ...prev]);
  }, []);
  const clear = useCallback(() => setEntries([]), []);

  return <C.Provider value={{ entries, log, clear }}>{children}</C.Provider>;
}

export function useAuditLog() {
  const c = useContext(C);
  if (!c) throw new Error("useAuditLog must be inside AuditLogProvider");
  return c;
}
