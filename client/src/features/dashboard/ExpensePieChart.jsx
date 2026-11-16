// Donut chart of the month's spending by category.

import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { CHART_COLORS } from "../../utils/constants.js";
import { formatCurrency } from "../../utils/format.js";

const CHART_HEIGHT = 280;

const TOOLTIP_STYLE = {
  background: "var(--color-surface)",
  border: "1px solid var(--color-border-strong)",
  borderRadius: "0.5rem",
  color: "var(--color-text)",
};

export function ExpensePieChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
      <PieChart>
        <Pie
          data={data}
          dataKey="total"
          nameKey="category"
          innerRadius="60%"
          outerRadius="85%"
          paddingAngle={2}
          stroke="var(--color-bg)"
        >
          {data.map((slice, index) => (
            <Cell key={slice.category} fill={CHART_COLORS[index % CHART_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          formatter={formatCurrency}
          contentStyle={TOOLTIP_STYLE}
          itemStyle={{ color: "var(--color-text)" }}
        />
        <Legend formatter={(name) => <span className="chart-legend-label">{name}</span>} />
      </PieChart>
    </ResponsiveContainer>
  );
}
