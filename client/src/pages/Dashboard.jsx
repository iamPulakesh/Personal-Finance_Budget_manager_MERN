// Dashboard page: the month's totals, spending chart, budget progress and upcoming bills.

import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { getDashboard } from "../api/dashboardApi.js";
import { AsyncContent } from "../components/AsyncContent.jsx";
import { Badge } from "../components/Badge.jsx";
import { Button } from "../components/Button.jsx";
import { Card } from "../components/Card.jsx";
import { EmptyState } from "../components/EmptyState.jsx";
import { MonthPicker } from "../components/MonthPicker.jsx";
import { Notice } from "../components/Notice.jsx";
import { PageHero } from "../components/PageHero.jsx";
import { BudgetProgressList } from "../features/budgets/BudgetProgressList.jsx";
import { ExpensePieChart } from "../features/dashboard/ExpensePieChart.jsx";
import { SummaryCards } from "../features/dashboard/SummaryCards.jsx";
import { ReminderList } from "../features/reminders/ReminderList.jsx";
import { useFetch } from "../hooks/useFetch.js";
import { useReminders } from "../hooks/useReminders.js";
import { getCurrentMonth } from "../utils/dates.js";

const UPCOMING_BILL_LIMIT = 4;

export default function Dashboard() {
  const [month, setMonth] = useState(getCurrentMonth);
  const fetchDashboard = useCallback(() => getDashboard(month), [month]);
  const { data, loading, error, reload } = useFetch(fetchDashboard);
  const reminders = useReminders();

  return (
    <>
      <PageHero title="Your month, at a glance">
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
              <Card title="Budgets">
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
            <section className="panel bills-panel">
              <div className="panel__heading">
                <h2 className="panel__title">
                  Upcoming bills
                  {reminders.overdueCount > 0 && (
                    <Badge tone="danger">{reminders.overdueCount} overdue</Badge>
                  )}
                </h2>
                <Link to="/reminders">All reminders</Link>
              </div>
              {!reminders.hasData && reminders.loading ? (
                <p className="lead">Loading bills...</p>
              ) : reminders.error ? (
                <div className="stack">
                  <Notice type="error" message={reminders.error} />
                  <div>
                    <Button variant="secondary" onClick={reminders.reload}>
                      Try again
                    </Button>
                  </div>
                </div>
              ) : reminders.reminders.length > 0 ? (
                <>
                  <ReminderList reminders={reminders.reminders.slice(0, UPCOMING_BILL_LIMIT)} />
                  {reminders.reminders.length > UPCOMING_BILL_LIMIT && (
                    <p className="reminder-more">
                      {reminders.reminders.length - UPCOMING_BILL_LIMIT} more on the reminders page.
                    </p>
                  )}
                </>
              ) : (
                <p className="lead">
                  No bills coming up. Add a reminder so a payment doesn't slip past you.
                </p>
              )}
            </section>
          </>
        )}
      </AsyncContent>
    </>
  );
}
