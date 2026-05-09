import { useEffect } from "react";
import { Activity, Radar, ShieldAlert, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";
import StatCard from "@/components/StatCard";
import ThreatCard from "@/components/ThreatCard";
import EmptyState from "@/components/EmptyState";
import ThreatTrendChart from "@/charts/ThreatTrendChart";
import RiskDonutChart from "@/charts/RiskDonutChart";
import ClusterActivityChart from "@/charts/ClusterActivityChart";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useTraceStore } from "@/store/useTraceStore";
import { formatDate, getThreatTone, toScore, truncateMiddle } from "@/utils/format";

export default function DashboardPage() {
  const { dashboard, isLoading, loadAll } = useTraceStore();

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge>Command dashboard</Badge>
          <h1 className="mt-3 font-display text-3xl font-bold text-foreground md:text-4xl">SOC Intelligence Overview</h1>
          <p className="mt-2 text-sm text-muted-foreground">Threat posture, phishing detection, and behavior clusters at a glance.</p>
        </div>
        <Badge variant="success">Live telemetry</Badge>
      </section>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-40" />
          ))}
        </div>
      ) : (
        <motion.div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" initial="initial" animate="animate">
          <StatCard title="Total Threats" value={dashboard.totalThreats} detail="all observations indexed" icon={Activity} />
          <StatCard title="Phishing Detected" value={dashboard.phishingDetected} detail="blocked or escalated" icon={ShieldAlert} tone="danger" />
          <StatCard title="Active Clusters" value={dashboard.activeClusters} detail="behavior groups tracked" icon={Radar} tone="warning" />
          <StatCard title="Threat Trend" value={`${toScore(dashboard.trendScore)}%`} detail="mean recent risk" icon={TrendingUp} tone="success" />
        </motion.div>
      )}

      <section className="grid gap-4 xl:grid-cols-3">
        <Card className="p-5 xl:col-span-2">
          <ThreatTrendChart data={dashboard.trendData} />
        </Card>
        <Card className="p-5">
          <RiskDonutChart data={dashboard.riskPie} />
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_420px]">
        <Card className="overflow-hidden">
          <div className="border-b border-border/80 p-5">
            <h2 className="font-display text-lg font-semibold">Recent Threat Table</h2>
            <p className="mt-1 text-sm text-muted-foreground">Latest submissions and clustering output</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="text-xs uppercase text-muted-foreground">
                <tr className="border-b border-border/80">
                  <th className="px-5 py-3 font-semibold">URL</th>
                  <th className="px-5 py-3 font-semibold">Threat Score</th>
                  <th className="px-5 py-3 font-semibold">Cluster ID</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.recent.map((threat) => (
                  <tr key={threat.id} className="border-b border-border/60 transition hover:bg-surface/35">
                    <td className="max-w-[320px] px-5 py-4 text-foreground">{truncateMiddle(threat.url, 60)}</td>
                    <td className="px-5 py-4 font-semibold">{toScore(threat.threat_score)}%</td>
                    <td className="px-5 py-4 text-muted-foreground">{threat.cluster_id}</td>
                    <td className="px-5 py-4">
                      <Badge variant={getThreatTone(threat.label, threat.threat_score)}>{threat.label}</Badge>
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">{formatDate(threat.timestamp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <ClusterActivityChart data={dashboard.clusterActivity} />
          </Card>
          {dashboard.recent.length ? (
            dashboard.recent.slice(0, 2).map((threat) => <ThreatCard key={threat.id} threat={threat} />)
          ) : (
            <EmptyState />
          )}
        </div>
      </section>
    </div>
  );
}

