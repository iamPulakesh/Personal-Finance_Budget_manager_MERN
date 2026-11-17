// Donut chart beside the transaction list: totals per category for the current filters.

import { Card } from "../../components/Card.jsx";
import { EmptyState } from "../../components/EmptyState.jsx";
import { Spinner } from "../../components/Spinner.jsx";
import { TRANSACTION_TYPES } from "../../utils/constants.js";
import { ExpensePieChart } from "../dashboard/ExpensePieChart.jsx";

// summary: { type, byCategory } from the server, or null while it first loads
export function CategorySummary({ summary }) {
  const isIncome = summary?.type === TRANSACTION_TYPES.INCOME;

  let content;
  if (!summary) content = <Spinner />;
  else if (summary.byCategory.length > 0) content = <ExpensePieChart data={summary.byCategory} />;
  else {
    content = (
      <EmptyState
        title="Nothing to show"
        message={isIncome ? "No income matches these filters." : "No expenses match these filters."}
      />
    );
  }

  return (
    <aside className="transactions-layout__chart">
      <Card title={isIncome ? "Income by category" : "Spending by category"}>{content}</Card>
    </aside>
  );
}
