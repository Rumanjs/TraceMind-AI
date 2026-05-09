import { ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { formatDate, getThreatTone, toScore, truncateMiddle } from "@/utils/format";

export default function ThreatCard({ threat }) {
  const tone = getThreatTone(threat?.label, threat?.threat_score);
  return (
    <article className="rounded-xl border border-border/80 bg-surface/35 p-4 transition hover:border-primary/25 hover:bg-surface/55">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">{truncateMiddle(threat?.url, 70)}</p>
          <p className="mt-1 text-xs text-muted-foreground">{formatDate(threat?.timestamp)} - {threat?.cluster_id}</p>
        </div>
        <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" />
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <Badge variant={tone}>{threat?.label || "unknown"}</Badge>
        <span className="text-sm font-semibold text-foreground">{toScore(threat?.threat_score)}%</span>
      </div>
      <Progress className="mt-3" value={toScore(threat?.threat_score)} />
    </article>
  );
}


