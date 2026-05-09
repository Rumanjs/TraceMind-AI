import { motion } from "framer-motion";
import { Activity, GitBranch } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { formatLongDate, getThreatTone, toScore } from "@/utils/format";

export default function TimelineCard({ item, index = 0 }) {
  return (
    <motion.article
      initial={{ opacity: 0, x: -16 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ delay: index * 0.04 }}
      className="relative pl-8"
    >
      <span className="absolute left-0 top-2 grid h-4 w-4 place-items-center rounded-full border border-primary/40 bg-background shadow-glow">
        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
      </span>
      <div className="glass-panel rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Badge variant={getThreatTone("", item?.score)}>{item?.cluster_id}</Badge>
          <span className="text-xs text-muted-foreground">{formatLongDate(item?.timestamp)}</span>
        </div>
        <h3 className="mt-4 font-display text-lg font-semibold text-foreground">{item?.title}</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{item?.description}</p>
        <div className="mt-4 grid gap-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <GitBranch className="h-3.5 w-3.5" />
              Feature drift
            </span>
            <strong className="text-foreground">{item?.drift || 0}%</strong>
          </div>
          <Progress value={item?.drift || toScore(item?.score)} />
        </div>
        <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
          <Activity className="h-3.5 w-3.5 text-primary" />
          Mutation score {toScore(item?.score)}
        </div>
      </div>
    </motion.article>
  );
}

