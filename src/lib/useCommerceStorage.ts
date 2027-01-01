import { useEffect, useState } from "react";
export function useCommerceStorage<T>(key: string, initial: T) {
  const read = (): T => { try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : initial; } catch { return initial; } };
  const [value, setValue] = useState<T>(read);
  useEffect(() => {
    setValue(read());
    const sync = (event: Event) => { if (event instanceof StorageEvent ? event.key === key : (event as CustomEvent).detail === key) setValue(read()); };
    window.addEventListener("storage", sync); window.addEventListener("commerce-sync", sync);
    return () => { window.removeEventListener("storage", sync); window.removeEventListener("commerce-sync", sync); };
  }, [key]);
  const update = (next: T | ((previous: T) => T)) => {
    const result = typeof next === "function" ? (next as (previous: T) => T)(read()) : next;
    localStorage.setItem(key, JSON.stringify(result)); setValue(result);
    window.dispatchEvent(new CustomEvent("commerce-sync", { detail: key }));
  };
  return [value, update] as const;
}