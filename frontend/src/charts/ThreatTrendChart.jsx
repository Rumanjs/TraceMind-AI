import {
  Area,
  AreaChart,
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

export default function ThreatTrendChart({ data = [] }) {
  return (
    <div className="h-72">
      <div className="mb-4">
        <h3 className="font-display text-base font-semibold text-foreground">Threat Trend</h3>
        <p className="text-sm text-muted-foreground">Behavioral score drift across recent submissions</p>
      </div>
      <ResponsiveContainer width="100%" height="82%">
        <AreaChart data={data} margin={{ top: 8, right: 10, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="threatGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.34} />
              <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--color-border)" vertical={false} />
          <XAxis dataKey="name" stroke="var(--color-muted)" tickLine={false} axisLine={false} fontSize={12} />
          <YAxis stroke="var(--color-muted)" tickLine={false} axisLine={false} fontSize={12} domain={[0, 100]} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: "var(--color-primary)", strokeOpacity: 0.35 }} />
          <Area
            type="monotone"
            dataKey="threats"
            stroke="var(--color-primary)"
            strokeWidth={2.4}
            fill="url(#threatGradient)"
            activeDot={{ r: 5, fill: "var(--color-primary)" }}
          />
          <Area
            type="monotone"
            dataKey="confidence"
            stroke="var(--color-success)"
            strokeWidth={1.8}
            fill="transparent"
            strokeDasharray="4 4"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

