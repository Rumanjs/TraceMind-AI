import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const tooltipStyle = {
  background: "var(--color-card)",
  border: "1px solid var(--color-border)",
  borderRadius: 10,
  color: "var(--color-foreground)",
};

export default function ClusterActivityChart({ data = [] }) {
  return (
    <div className="h-72">
      <div className="mb-4">
        <h3 className="font-display text-base font-semibold text-foreground">Cluster Activity</h3>
        <p className="text-sm text-muted-foreground">Observed attacks per behavior group</p>
      </div>
      <ResponsiveContainer width="100%" height="82%">
        <BarChart data={data} margin={{ top: 8, right: 10, left: -18, bottom: 0 }}>
          <CartesianGrid stroke="var(--color-border)" vertical={false} />
          <XAxis dataKey="name" stroke="var(--color-muted)" tickLine={false} axisLine={false} fontSize={12} />
          <YAxis stroke="var(--color-muted)" tickLine={false} axisLine={false} fontSize={12} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--color-overlay)" }} />
          <Bar dataKey="attacks" fill="var(--color-primary)" radius={[8, 8, 0, 0]} />
          <Bar dataKey="score" fill="var(--color-warning)" radius={[8, 8, 0, 0]} opacity={0.55} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

