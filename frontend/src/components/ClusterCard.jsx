import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, Network, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/utils/cn";
import { formatDate, toScore } from "@/utils/format";

export default function ClusterCard({ cluster }) {
  const [open, setOpen] = useState(false);
  const tone = cluster?.riskTone || "default";

  return (
    <motion.article
      layout
      className="glass-panel overflow-hidden rounded-xl p-5 transition hover:border-primary/25 hover:shadow-glow"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <Badge variant={tone}>{cluster?.riskLevel || "Unknown"} risk</Badge>
          <h3 className="mt-3 font-display text-xl font-semibold text-foreground">{cluster?.cluster_id}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{cluster?.attackCount || 0} similar attacks observed</p>
        </div>
        <div className="relative h-20 w-24 shrink-0">
          <div className="absolute left-3 top-6 h-3 w-3 rounded-full bg-primary shadow-glow" />
          <div className="absolute right-5 top-2 h-2.5 w-2.5 rounded-full bg-danger shadow-danger" />
          <div className="absolute bottom-4 left-12 h-2.5 w-2.5 rounded-full bg-warning" />
          <div className="absolute left-5 top-8 h-px w-14 rotate-[-18deg] bg-primary/35" />
          <div className="absolute right-7 top-5 h-px w-11 rotate-[46deg] bg-danger/35" />
          <Network className="absolute bottom-0 right-0 h-5 w-5 text-muted-foreground" />
        </div>
      </div>

      <div className="mt-5 grid gap-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Similarity score</span>
          <strong className="text-foreground">{toScore(cluster?.similarityScore)}%</strong>
        </div>
        <Progress value={toScore(cluster?.similarityScore)} />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 text-xs text-muted-foreground">
        <div className="rounded-lg border border-border/80 bg-surface/35 p-3">
          <span>First seen</span>
          <strong className="mt-1 block text-foreground">{formatDate(cluster?.firstSeen)}</strong>
        </div>
        <div className="rounded-lg border border-border/80 bg-surface/35 p-3">
          <span>Last seen</span>
          <strong className="mt-1 block text-foreground">{formatDate(cluster?.lastSeen)}</strong>
        </div>
      </div>

      <Button
        type="button"
        variant="ghost"
        className="mt-4 w-full justify-between"
        onClick={() => setOpen((current) => !current)}
      >
        Cluster details
        <ChevronDown className={cn("h-4 w-4 transition", open && "rotate-180")} />
      </Button>

      {open ? (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="mt-2 space-y-3 border-t border-border/80 pt-4"
        >
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ShieldAlert className="h-4 w-4 text-warning" />
            Domains: {cluster?.domains?.length ? cluster.domains.join(", ") : "No linked domains"}
          </div>
          <div className="grid gap-2">
            {(cluster?.attacks || []).slice(0, 3).map((attack) => (
              <div key={attack.id} className="rounded-lg bg-surface/35 px-3 py-2 text-xs text-muted-foreground">
                {attack.url}
              </div>
            ))}
          </div>
        </motion.div>
      ) : null}
    </motion.article>
  );
}

