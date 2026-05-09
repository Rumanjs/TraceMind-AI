import { Download, FileJson, Printer, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ScoreGauge from "@/components/ScoreGauge";
import ThreatTrendChart from "@/charts/ThreatTrendChart";
import RiskDonutChart from "@/charts/RiskDonutChart";
import ClusterActivityChart from "@/charts/ClusterActivityChart";
import { formatLongDate } from "@/utils/format";

export default function ReportViewer({ report }) {
  if (!report) return null;

  function exportJson() {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "tracemind-report.json";
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success("JSON report exported");
  }

  function printReport() {
    window.print();
    toast.message("Report print view opened");
  }

  return (
    <section className="print-surface glass-panel overflow-hidden rounded-xl">
      <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-border/80 p-5">
        <div>
          <h2 className="font-display text-xl font-semibold text-foreground">{report.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">Generated {formatLongDate(report.generatedAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={printReport}>
            <Download className="h-4 w-4" />
            Export PDF
          </Button>
          <Button variant="secondary" onClick={exportJson}>
            <FileJson className="h-4 w-4" />
            Export JSON
          </Button>
          <Button variant="outline" onClick={printReport}>
            <Printer className="h-4 w-4" />
            Print
          </Button>
        </div>
      </div>

      <div className="grid gap-6 p-5 lg:grid-cols-[280px_minmax(0,1fr)]">
        <div className="rounded-xl border border-border/80 bg-surface/35 p-5">
          <ScoreGauge value={report.riskScore} label="phishing" size="lg" />
          <Badge className="mt-4" variant="warning">Enterprise intelligence</Badge>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">{report.summary}</p>
        </div>

        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <Metric label="Total observations" value={report.metrics.totalThreats} />
            <Metric label="Phishing detected" value={report.metrics.phishingDetected} />
            <Metric label="Active clusters" value={report.metrics.activeClusters} />
          </div>
          <div className="grid gap-4 xl:grid-cols-3">
            <div className="xl:col-span-2 rounded-xl border border-border/80 bg-surface/35 p-4">
              <ThreatTrendChart data={report.metrics.trendData} />
            </div>
            <div className="rounded-xl border border-border/80 bg-surface/35 p-4">
              <RiskDonutChart data={report.metrics.riskPie} />
            </div>
          </div>
          <div className="rounded-xl border border-border/80 bg-surface/35 p-4">
            <ClusterActivityChart data={report.metrics.clusterActivity} />
          </div>
        </div>
      </div>

      <div className="grid gap-5 border-t border-border/80 p-5 lg:grid-cols-2">
        <section>
          <h3 className="font-display text-lg font-semibold text-foreground">Cluster Analysis</h3>
          <div className="mt-4 space-y-3">
            {report.clusters.slice(0, 4).map((cluster) => (
              <div key={cluster.cluster_id} className="rounded-lg border border-border/80 bg-surface/35 p-4">
                <div className="flex items-center justify-between gap-3">
                  <strong className="text-foreground">{cluster.cluster_id}</strong>
                  <Badge variant={cluster.riskTone}>{cluster.riskLevel}</Badge>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {cluster.attackCount} attacks, {cluster.domains.length || 1} linked entities, high-value behavioral correlation.
                </p>
              </div>
            ))}
          </div>
        </section>
        <section>
          <h3 className="font-display text-lg font-semibold text-foreground">Recommendations</h3>
          <div className="mt-4 space-y-3">
            {report.recommendations.map((item) => (
              <div key={item} className="flex gap-3 rounded-lg border border-border/80 bg-surface/35 p-4">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                <p className="text-sm leading-6 text-muted-foreground">{item}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}

function Metric({ label, value }) {
  return (
    <div className="rounded-xl border border-border/80 bg-surface/35 p-4">
      <span className="text-xs uppercase text-muted-foreground">{label}</span>
      <strong className="mt-2 block font-display text-2xl text-foreground">{value}</strong>
    </div>
  );
}

