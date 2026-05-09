import { useEffect } from "react";
import { GitBranch, Waves } from "lucide-react";
import TimelineCard from "@/components/TimelineCard";
import EvolutionDriftChart from "@/charts/EvolutionDriftChart";
import ThreatTrendChart from "@/charts/ThreatTrendChart";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useTraceStore } from "@/store/useTraceStore";

export default function EvolutionTimelinePage() {
  const { timeline, dashboard, loadAll } = useTraceStore();

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge>
            <GitBranch className="h-3.5 w-3.5" />
            Evolution timeline
          </Badge>
          <h1 className="mt-3 font-display text-3xl font-bold md:text-4xl">Behavior Mutation Analysis</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            See how attacker features drift across observations, clusters, and response thresholds.
          </p>
        </div>
        <Badge variant="warning">
          <Waves className="h-3.5 w-3.5" />
          Drift monitoring
        </Badge>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Card className="p-5">
          <EvolutionDriftChart data={timeline} />
        </Card>
        <Card className="p-5">
          <ThreatTrendChart data={dashboard.trendData} />
        </Card>
      </section>

      <section className="relative space-y-5 before:absolute before:bottom-0 before:left-[7px] before:top-2 before:w-px before:bg-gradient-to-b before:from-primary before:via-border/60 before:to-transparent">
        {timeline.map((item, index) => (
          <TimelineCard key={item.id} item={item} index={index} />
        ))}
      </section>
    </div>
  );
}

