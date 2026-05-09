import { BrainCircuit } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/utils/cn";

export default function LoadingScreen({ label = "Synchronizing intelligence", compact = false }) {
  return (
    <div
      className={cn(
        "grid place-items-center",
        compact ? "min-h-56" : "min-h-screen",
      )}
      role="status"
      aria-live="polite"
    >
      <div className="glass-panel relative w-full max-w-sm overflow-hidden rounded-xl p-6 text-center">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
        <motion.div
          className="mx-auto grid h-14 w-14 place-items-center rounded-xl border border-primary/25 bg-primary/10 text-primary"
          animate={{ rotate: [0, 8, -8, 0], boxShadow: ["0 0 0 var(--color-primary-glow)", "0 0 36px var(--color-primary-glow)", "0 0 0 var(--color-primary-glow)"] }}
          transition={{ duration: 2.2, repeat: Infinity }}
        >
          <BrainCircuit className="h-7 w-7" />
        </motion.div>
        <p className="mt-4 font-display text-base font-semibold text-foreground">{label}</p>
        <div className="relative mt-5 h-1 overflow-hidden rounded-full bg-border/70">
          <div className="absolute inset-y-0 w-1/2 animate-scan rounded-full bg-primary" />
        </div>
      </div>
    </div>
  );
}

