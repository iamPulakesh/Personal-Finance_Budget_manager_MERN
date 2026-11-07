import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { getDashboard } from "../api/dashboardApi.js";
import { AsyncContent } from "../components/AsyncContent.jsx";
import { Card } from "../components/Card.jsx";
import { EmptyState } from "../components/EmptyState.jsx";
import { MonthPicker } from "../components/MonthPicker.jsx";
import { PageHero } from "../components/PageHero.jsx";
import { BudgetProgressList } from "../features/budgets/BudgetProgressList.jsx";
import { ExpensePieChart } from "../features/dashboard/ExpensePieChart.jsx";
import { SummaryCards } from "../features/dashboard/SummaryCards.jsx";
import { useFetch } from "../hooks/useFetch.js";
import { getCurrentMonth } from "../utils/dates.js";

export default function Dashboard() {
  const [month, setMonth] = useState(getCurrentMonth);
  const fetchDashboard = useCallback(() => getDashboard(month), [month]);
  const { data, loading, error, reload } = useFetch(fetchDashboard);

  return (
    <>
      <PageHero
        title="Your month, at a glance"
        description="Income, spending and budget progress for the month you pick."
      >
        <MonthPicker value={month} onChange={setMonth} />
      </PageHero>

      <AsyncContent hasData={data !== null} loading={loading} error={error} onRetry={reload}>
        {data && (
          <>
            <SummaryCards totals={data.totals} />
            <div className="split">
              <Card title="Spending by category">
                {data.expenseByCategory.length > 0 ? (
                  <ExpensePieChart data={data.expenseByCategory} />
                ) : (
                  <EmptyState
                    title="No expenses this month"
                    message="Add a transaction and it will show up here."
                  />
                )}
              </Card>
              <Card title="Budgets" action={<Link to="/budgets">Manage →</Link>}>
                {data.budgets.length > 0 ? (
                  <BudgetProgressList budgets={data.budgets} />
                ) : (
                  <EmptyState
                    title="No budgets set"
                    message="Give a category a monthly limit to track it."
                  />
                )}
              </Card>
            </div>
          </>
        )}
      </AsyncContent>
    </>
  );
}
