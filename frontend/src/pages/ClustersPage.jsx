import { useEffect, useMemo, useState } from "react";
import { Filter, Radar, Search } from "lucide-react";
import ClusterCard from "@/components/ClusterCard";
import EmptyState from "@/components/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTraceStore } from "@/store/useTraceStore";

export default function ClustersPage() {
  const [query, setQuery] = useState("");
  const [risk, setRisk] = useState("all");
  const { clusters, loadAll } = useTraceStore();

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const filtered = useMemo(() => {
    return clusters.filter((cluster) => {
      const text = `${cluster.cluster_id} ${cluster.riskLevel} ${cluster.domains.join(" ")}`.toLowerCase();
      const matchesQuery = text.includes(query.toLowerCase());
      const matchesRisk = risk === "all" || cluster.riskTone === risk;
      return matchesQuery && matchesRisk;
    });
  }, [clusters, query, risk]);

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge>
            <Radar className="h-3.5 w-3.5" />
            Attack clusters
          </Badge>
          <h1 className="mt-3 font-display text-3xl font-bold md:text-4xl">Attacker Behavior Groups</h1>
          <p className="mt-2 text-sm text-muted-foreground">Search, filter, and inspect clusters created from behavioral similarity.</p>
        </div>
        <Badge variant="muted">{filtered.length} visible clusters</Badge>
      </section>

      <Card className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={query} onChange={(event) => setQuery(event.target.value)} className="pl-9" placeholder="Search clusters, domains, or risk levels..." />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Tabs value={risk} onValueChange={setRisk}>
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="danger">Critical</TabsTrigger>
                <TabsTrigger value="warning">Elevated</TabsTrigger>
                <TabsTrigger value="success">Low</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>
      </Card>

      {filtered.length ? (
        <section className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {filtered.map((cluster) => (
            <ClusterCard key={cluster.cluster_id} cluster={cluster} />
          ))}
        </section>
      ) : (
        <EmptyState title="No matching clusters" description="Adjust the search or risk filter to widen the cluster set." />
      )}

      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold">Cluster Playbook</h2>
            <p className="mt-1 text-sm text-muted-foreground">Suggested triage for behavior groups</p>
          </div>
          <Button variant="secondary">Sync to SIEM</Button>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {["Block repeated credential paths", "Watch infrastructure reuse", "Preserve fingerprint evidence"].map((item) => (
            <div key={item} className="rounded-lg border border-border/80 bg-surface/35 p-4 text-sm text-muted-foreground">
              {item}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

