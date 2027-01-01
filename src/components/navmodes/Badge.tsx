import { motion } from "framer-motion";

export function NavBadge({ count, className = "" }: { count?: number; className?: string }) {
  if (!count || count <= 0) return null;
  return (
    <motion.span
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      className={`absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center shadow-lg ring-2 ring-slate-900 ${className}`}
    >
      {count > 99 ? "99+" : count}
    </motion.span>
  );
}
