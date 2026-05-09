import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const tooltipStyle = {
  background: "var(--color-chart-tooltip-bg)",
  border: "1px solid var(--color-border)",
  borderRadius: 10,
  color: "var(--color-foreground)",
};

export default function EvolutionDriftChart({ data = [] }) {
  const chartData = data.map((item, index) => ({
    name: item.cluster_id || `T-${index + 1}`,
    drift: item.drift || 0,
    score: Math.round((item.score || 0) * 100),
  }));

  return (
    <div className="h-72">
      <div className="mb-4">
        <h3 className="font-display text-base font-semibold text-foreground">Behavioral Evolution</h3>
        <p className="text-sm text-muted-foreground">Feature drift and mutation pressure</p>
      </div>
      <ResponsiveContainer width="100%" height="82%">
        <LineChart data={chartData} margin={{ top: 8, right: 10, left: -18, bottom: 0 }}>
          <CartesianGrid stroke="var(--color-chart-grid)" vertical={false} />
          <XAxis dataKey="name" stroke="var(--color-muted)" tickLine={false} axisLine={false} fontSize={12} />
          <YAxis stroke="var(--color-muted)" tickLine={false} axisLine={false} fontSize={12} domain={[0, 100]} />
          <Tooltip contentStyle={tooltipStyle} />
          <Line type="monotone" dataKey="drift" stroke="var(--color-primary)" strokeWidth={2.4} dot={{ r: 3 }} />
          <Line type="monotone" dataKey="score" stroke="var(--color-danger)" strokeWidth={2} dot={false} strokeDasharray="4 4" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

