import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/utils/cn";

export default function StatCard({ title, value, detail, icon: Icon, tone = "cyan" }) {
  const tones = {
    cyan: "text-primary bg-primary/10 border-primary/25",
    danger: "text-danger bg-danger/10 border-danger/25",
    success: "text-success bg-success/10 border-success/25",
    warning: "text-warning bg-warning/10 border-warning/25",
  };

  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
      <Card className="group relative overflow-hidden p-5 hover:border-primary/25 hover:shadow-glow">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 transition group-hover:opacity-100" />
        <div className="flex items-start justify-between gap-3">
          <div className={cn("grid h-10 w-10 place-items-center rounded-lg border", tones[tone])}>
            <Icon className="h-5 w-5" />
          </div>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground transition group-hover:text-primary" />
        </div>
        <p className="mt-5 text-sm text-muted-foreground">{title}</p>
        <strong className="mt-2 block font-display text-3xl font-bold text-foreground">{value}</strong>
        <span className="mt-2 block text-xs text-muted-foreground">{detail}</span>
      </Card>
    </motion.div>
  );
}

