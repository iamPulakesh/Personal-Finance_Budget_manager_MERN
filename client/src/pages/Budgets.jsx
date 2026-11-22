// Budgets page: view, set, edit and delete monthly limits.

import { useCallback, useRef, useState } from "react";
import { deleteBudget, listBudgets, saveBudget } from "../api/budgetsApi.js";
import { AsyncContent } from "../components/AsyncContent.jsx";
import { Button } from "../components/Button.jsx";
import { EmptyState } from "../components/EmptyState.jsx";
import { Modal } from "../components/Modal.jsx";
import { MonthPicker } from "../components/MonthPicker.jsx";
import { Notice } from "../components/Notice.jsx";
import { PageHero } from "../components/PageHero.jsx";
import { BudgetForm } from "../features/budgets/BudgetForm.jsx";
import { BudgetProgressList } from "../features/budgets/BudgetProgressList.jsx";
import { useCategories } from "../hooks/useCategories.js";
import { useFetch } from "../hooks/useFetch.js";
import { useNotice } from "../hooks/useNotice.js";
import { getCurrentMonth } from "../utils/dates.js";
import { getErrorMessage } from "../utils/format.js";

export default function Budgets() {
  const [month, setMonth] = useState(getCurrentMonth);
  const { expense: expenseCategories } = useCategories();
  const { notice, showSuccess, showError, dismiss } = useNotice();

  const fetchBudgets = useCallback(() => listBudgets(month), [month]);
  const { data, loading, error, reload } = useFetch(fetchBudgets);

  // null = closed, { budget: null } = adding
  const [editor, setEditor] = useState(null);
  // id of the budget being deleted, so its button can show progress
  const [deletingId, setDeletingId] = useState(null);
  // closing through the modal lets it slide away instead of vanishing
  const editorModalRef = useRef(null);
  const closeEditor = () => editorModalRef.current?.close();

  const handleSave = async (values) => {
    await saveBudget({ ...values, month });
    reload();
    closeEditor();
    showSuccess("Budget saved");
  };

  // deletes straight away, no confirmation step
  const handleDelete = async (budget) => {
    setDeletingId(budget.id);
    try {
      await deleteBudget(budget.id);
      reload();
      showSuccess(`${budget.category} budget deleted`);
    } catch (deleteError) {
      showError(getErrorMessage(deleteError));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <PageHero title=" Budgets & Limits">
        <MonthPicker value={month} onChange={setMonth} />
        <Button onClick={() => setEditor({ budget: null })}>Set budget</Button>
      </PageHero>

      <Notice {...notice} onDismiss={dismiss} />

      <AsyncContent hasData={data !== null} loading={loading} error={error} onRetry={reload}>
        {data?.budgets.length > 0 ? (
          <div className="section">
            <BudgetProgressList
              budgets={data.budgets}
              onEdit={(budget) => setEditor({ budget })}
              onDelete={handleDelete}
              deletingId={deletingId}
            />
          </div>
        ) : (
          <EmptyState
            title="No budgets for this month"
            message="Set a limit for an expense category to see how much of it you have used."
          />
        )}
      </AsyncContent>

      {editor && (
        <Modal
          ref={editorModalRef}
          title={editor.budget ? `Edit ${editor.budget.category} budget` : "Set budget"}
          onClose={() => setEditor(null)}
        >
          <BudgetForm
            categories={expenseCategories}
            budget={editor.budget}
            onSubmit={handleSave}
            onCancel={closeEditor}
          />
        </Modal>
      )}
    </>
  );
}
