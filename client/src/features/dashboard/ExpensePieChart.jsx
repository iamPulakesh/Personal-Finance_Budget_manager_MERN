import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { CHART_COLORS } from "../../utils/constants.js";
import { formatCurrency } from "../../utils/format.js";

const CHART_HEIGHT = 280;

export function ExpensePieChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
      <PieChart>
        <Pie data={data} dataKey="total" nameKey="category" innerRadius="55%" outerRadius="85%">
          {data.map((slice, index) => (
            <Cell key={slice.category} fill={CHART_COLORS[index % CHART_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip formatter={formatCurrency} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
