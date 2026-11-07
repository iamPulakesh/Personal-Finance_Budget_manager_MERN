import { formatCurrency } from "../../utils/format.js";

export function SummaryCards({ totals }) {
  const balanceTone = totals.balance < 0 ? "expense" : "income";

  return (
    <div className="summary-grid">
      <div className="stat">
        <span className="stat__label">Income</span>
        <span className="stat__value amount--income">{formatCurrency(totals.income)}</span>
      </div>
      <div className="stat">
        <span className="stat__label">Expenses</span>
        <span className="stat__value amount--expense">{formatCurrency(totals.expense)}</span>
      </div>
      <div className="stat">
        <span className="stat__label">Net balance</span>
        <span className={`stat__value amount--${balanceTone}`}>
          {formatCurrency(totals.balance)}
        </span>
      </div>
    </div>
  );
}
