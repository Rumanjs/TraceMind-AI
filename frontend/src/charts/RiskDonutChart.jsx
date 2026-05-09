import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

const tooltipStyle = {
  background: "var(--color-card)",
  border: "1px solid var(--color-border)",
  borderRadius: 10,
  color: "var(--color-foreground)",
};

export default function RiskDonutChart({ data = [] }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  return (
    <div className="h-72">
      <div className="mb-4">
        <h3 className="font-display text-base font-semibold text-foreground">Safe vs Phishing</h3>
        <p className="text-sm text-muted-foreground">Classification distribution</p>
      </div>
      <div className="relative h-[82%]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="62%"
              outerRadius="86%"
              paddingAngle={4}
              stroke="var(--color-score-ring)"
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="text-center">
            <strong className="font-display text-2xl text-foreground">{total}</strong>
            <span className="block text-xs text-muted-foreground">events</span>
          </div>
        </div>
      </div>
    </div>
  );
}
