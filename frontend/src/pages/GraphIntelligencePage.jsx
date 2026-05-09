import { useEffect } from "react";
import { Network, ScanLine } from "lucide-react";
import GraphCanvas from "@/components/GraphCanvas";
import EmptyState from "@/components/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useTraceStore } from "@/store/useTraceStore";

export default function GraphIntelligencePage() {
  const { graph, clusters, loadAll } = useTraceStore();

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  if (!graph || !graph.nodes || graph.nodes.length === 0) {
    return (
      <div className="space-y-6">
        <section className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Badge>
              <Network className="h-3.5 w-3.5" />
              Graph intelligence
            </Badge>
            <h1 className="mt-3 font-display text-3xl font-bold md:text-4xl">Threat Relationship Map</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Explore domains, IP addresses, clusters, fingerprints, and shared infrastructure as an interactive graph.
            </p>
          </div>
        </section>
        <EmptyState title="No graph data available" description="Run some analyses to generate graph data." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge>
            <Network className="h-3.5 w-3.5" />
            Graph intelligence
          </Badge>
          <h1 className="mt-3 font-display text-3xl font-bold md:text-4xl">Threat Relationship Map</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Explore domains, IP addresses, clusters, fingerprints, and shared infrastructure as an interactive graph.
          </p>
        </div>
        <Badge variant="success">Zoom - pan - inspect</Badge>
      </section>

      <GraphCanvas graph={graph} className="min-h-[680px]" />

      <section className="grid gap-4 md:grid-cols-3">
        {[
          ["Nodes", graph?.nodes?.length || 0],
          ["Edges", graph?.edges?.length || 0],
          ["Clusters", clusters.length],
        ].map(([label, value]) => (
          <Card key={label} className="p-5">
            <ScanLine className="h-5 w-5 text-primary" />
            <span className="mt-4 block text-sm text-muted-foreground">{label}</span>
            <strong className="mt-2 block font-display text-3xl text-foreground">{value}</strong>
          </Card>
        ))}
      </section>
    </div>
  );
}


