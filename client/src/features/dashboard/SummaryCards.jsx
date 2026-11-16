// The income, expenses and net balance cards on the dashboard.

import { formatCurrency } from "../../utils/format.js";

export function SummaryCards({ totals }) {
  const stats = [
    { label: "Income", value: totals.income, tone: "income" },
    { label: "Expenses", value: totals.expense, tone: "expense" },
    {
      label: "Net balance",
      value: totals.balance,
      tone: totals.balance < 0 ? "expense" : "income",
    },
  ];

  return (
    <div className="stats">
      {stats.map(({ label, value, tone }) => (
        <div key={label} className="stat">
          <span className={`stat__value mono amount--${tone}`}>{formatCurrency(value)}</span>
          <span className="stat__label">{label}</span>
        </div>
      ))}
    </div>
  );
}
