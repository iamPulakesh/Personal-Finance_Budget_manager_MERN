import { Badge } from "../../components/Badge.jsx";
import { Button } from "../../components/Button.jsx";
import { ProgressBar } from "../../components/ProgressBar.jsx";
import { BUDGET_STATUS } from "../../utils/constants.js";
import { formatCurrency, formatPercent } from "../../utils/format.js";

const STATUS_BADGE = {
  [BUDGET_STATUS.OK]: { tone: "success", label: "on track" },
  [BUDGET_STATUS.WARNING]: { tone: "warning", label: "near limit" },
  [BUDGET_STATUS.EXCEEDED]: { tone: "danger", label: "over limit" },
};

function getRemainingMessage({ spent, limit }) {
  if (spent > limit) return `Over by ${formatCurrency(spent - limit)}`;
  if (spent === limit) return "Limit reached";
  return `${formatCurrency(limit - spent)} left`;
}

export function BudgetProgressList({ budgets, onEdit }) {
  return (
    <ul className="budget-list">
      {budgets.map((budget) => {
        const { tone, label } = STATUS_BADGE[budget.status];
        return (
          <li key={budget.id} className="budget-item">
            <div className="budget-item__header">
              <span className="budget-item__name">
                {budget.category}
                <Badge tone={tone}>{label}</Badge>
              </span>
              <span className="budget-item__amounts mono">
                {formatCurrency(budget.spent)} / {formatCurrency(budget.limit)}
              </span>
            </div>
            <ProgressBar
              percent={budget.percentUsed}
              status={budget.status}
              label={`${budget.category} budget used`}
            />
            <div className="budget-item__footer">
              <span className="budget-item__message mono">
                {formatPercent(budget.percentUsed)} used · {getRemainingMessage(budget)}
              </span>
              {onEdit && (
                <Button variant="secondary" onClick={() => onEdit(budget)}>
                  Edit
                </Button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
