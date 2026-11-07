import { Button } from "../../components/Button.jsx";
import { ProgressBar } from "../../components/ProgressBar.jsx";
import { BUDGET_STATUS } from "../../utils/constants.js";
import { formatCurrency, formatPercent } from "../../utils/format.js";

function getStatusMessage({ status, spent, limit }) {
  if (status === BUDGET_STATUS.EXCEEDED) {
    return spent > limit ? `Over budget by ${formatCurrency(spent - limit)}` : "Budget fully used";
  }
  if (status === BUDGET_STATUS.WARNING)
    return `${formatCurrency(limit - spent)} left, nearing the limit`;
  return `${formatCurrency(limit - spent)} left`;
}

export function BudgetProgressList({ budgets, onEdit }) {
  return (
    <ul className="budget-list">
      {budgets.map((budget) => (
        <li key={budget.id} className="budget-item">
          <div className="budget-item__header">
            <strong>{budget.category}</strong>
            <span>
              {formatCurrency(budget.spent)} of {formatCurrency(budget.limit)} (
              {formatPercent(budget.percentUsed)})
            </span>
          </div>
          <ProgressBar
            percent={budget.percentUsed}
            status={budget.status}
            label={`${budget.category} budget used`}
          />
          <div className="budget-item__footer">
            <span className={`budget-item__message budget-item__message--${budget.status}`}>
              {getStatusMessage(budget)}
            </span>
            {onEdit && (
              <Button variant="secondary" onClick={() => onEdit(budget)}>
                Edit
              </Button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
