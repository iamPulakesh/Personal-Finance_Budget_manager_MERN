import { useCallback, useState } from "react";
import { listBudgets, saveBudget } from "../api/budgetsApi.js";
import { AsyncContent } from "../components/AsyncContent.jsx";
import { Button } from "../components/Button.jsx";
import { EmptyState } from "../components/EmptyState.jsx";
import { Modal } from "../components/Modal.jsx";
import { MonthPicker } from "../components/MonthPicker.jsx";
import { Notice } from "../components/Notice.jsx";
import { BudgetForm } from "../features/budgets/BudgetForm.jsx";
import { BudgetProgressList } from "../features/budgets/BudgetProgressList.jsx";
import { useCategories } from "../hooks/useCategories.js";
import { useFetch } from "../hooks/useFetch.js";
import { useNotice } from "../hooks/useNotice.js";
import { getCurrentMonth } from "../utils/dates.js";

export default function Budgets() {
  const [month, setMonth] = useState(getCurrentMonth);
  const { expense: expenseCategories } = useCategories();
  const { notice, showSuccess, dismiss } = useNotice();

  const fetchBudgets = useCallback(() => listBudgets(month), [month]);
  const { data, loading, error, reload } = useFetch(fetchBudgets);

  // null = closed, { budget: null } = adding
  const [editor, setEditor] = useState(null);

  const handleSave = async (values) => {
    await saveBudget({ ...values, month });
    reload();
    setEditor(null);
    showSuccess("Budget saved");
  };

  return (
    <>
      <div className="page__header">
        <h1>Budgets</h1>
        <div className="page__actions">
          <MonthPicker value={month} onChange={setMonth} />
          <Button onClick={() => setEditor({ budget: null })}>Set budget</Button>
        </div>
      </div>

      <Notice {...notice} onDismiss={dismiss} />

      <AsyncContent hasData={data !== null} loading={loading} error={error} onRetry={reload}>
        {data?.budgets.length > 0 ? (
          <BudgetProgressList budgets={data.budgets} onEdit={(budget) => setEditor({ budget })} />
        ) : (
          <EmptyState
            title="No budgets for this month"
            message="Set a limit for an expense category to track how much you have spent."
          />
        )}
      </AsyncContent>

      {editor && (
        <Modal
          title={editor.budget ? `Edit ${editor.budget.category} budget` : "Set budget"}
          onClose={() => setEditor(null)}
        >
          <BudgetForm
            categories={expenseCategories}
            budget={editor.budget}
            onSubmit={handleSave}
            onCancel={() => setEditor(null)}
          />
        </Modal>
      )}
    </>
  );
}
