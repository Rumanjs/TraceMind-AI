import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import ReportViewer from "@/components/ReportViewer";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTraceStore } from "@/store/useTraceStore";

export default function ReportsPage() {
  const { reports, loadAll } = useTraceStore();
  const [active, setActive] = useState("exec-intel");

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const report = reports.find((item) => item.id === active) || reports[0];

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge>
            <FileText className="h-3.5 w-3.5" />
            Reports
          </Badge>
          <h1 className="mt-3 font-display text-3xl font-bold md:text-4xl">Enterprise Threat Reports</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Executive-ready intelligence briefs with scores, charts, cluster analysis, timelines, and recommendations.
          </p>
        </div>
        <Tabs value={active} onValueChange={setActive}>
          <TabsList>
            {reports.map((item) => (
              <TabsTrigger key={item.id} value={item.id}>Executive</TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </section>

      {report ? <ReportViewer report={report} /> : <Card className="p-8 text-muted-foreground">No reports are available yet.</Card>}
    </div>
  );
}

