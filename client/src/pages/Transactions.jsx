// Transactions page: category chart plus a filtered, paginated list with add, edit and delete,
// and (for the owner) a button that emails this period's expense report.

import { useRef, useState } from "react";
import { sendReportNow } from "../api/reportsApi.js";
import { AsyncContent } from "../components/AsyncContent.jsx";
import { Button } from "../components/Button.jsx";
import { EmptyState } from "../components/EmptyState.jsx";
import { Modal } from "../components/Modal.jsx";
import { Notice } from "../components/Notice.jsx";
import { PageHero } from "../components/PageHero.jsx";
import { CategorySummary } from "../features/transactions/CategorySummary.jsx";
import { TransactionFilters } from "../features/transactions/TransactionFilters.jsx";
import { TransactionForm } from "../features/transactions/TransactionForm.jsx";
import { TransactionTable } from "../features/transactions/TransactionTable.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { useCategories } from "../hooks/useCategories.js";
import { useNotice } from "../hooks/useNotice.js";
import { useTransactions } from "../hooks/useTransactions.js";
import { formatDate } from "../utils/dates.js";
import { getErrorMessage } from "../utils/format.js";

export default function Transactions() {
  const { user } = useAuth();
  const categories = useCategories();
  const { notice, showSuccess, showError, dismiss } = useNotice();
  const {
    transactions,
    pagination,
    summary,
    hasData,
    loading,
    error,
    reload,
    filters,
    updateFilters,
    resetFilters,
    setPage,
    create,
    update,
    remove,
  } = useTransactions();

  // null = closed, { transaction: null } = adding
  const [editor, setEditor] = useState(null);
  // id of the transaction being deleted, so its button can show progress
  const [deletingId, setDeletingId] = useState(null);
  // closing through the modal lets it slide away instead of vanishing
  const editorModalRef = useRef(null);
  const closeEditor = () => editorModalRef.current?.close();
  const [isSendingReport, setIsSendingReport] = useState(false);

  const handleSave = async (payload) => {
    const isEditing = Boolean(editor.transaction);
    if (isEditing) await update(editor.transaction.id, payload);
    else await create(payload);
    closeEditor();
    showSuccess(isEditing ? "Transaction updated" : "Transaction added");
  };

  // deletes straight away, no confirmation step
  const handleDelete = async (transaction) => {
    setDeletingId(transaction.id);
    try {
      await remove(transaction.id);
      showSuccess("Transaction deleted");
    } catch (deleteError) {
      showError(getErrorMessage(deleteError));
    } finally {
      setDeletingId(null);
    }
  };

  // the monthly report goes out on the 7th; this sends the current period so far, to test it
  const handleSendReport = async () => {
    setIsSendingReport(true);
    try {
      const { period, sentTo } = await sendReportNow();
      showSuccess(
        `Report for ${formatDate(period.from)} – ${formatDate(period.to)} sent to ${sentTo}`,
      );
    } catch (sendError) {
      showError(getErrorMessage(sendError));
    } finally {
      setIsSendingReport(false);
    }
  };

  const hasActiveFilters = Object.values(filters).some(Boolean);

  return (
    <>
      <PageHero title="Transaction history">
        {user.receivesReports && (
          <Button variant="secondary" isLoading={isSendingReport} onClick={handleSendReport}>
            Email report
          </Button>
        )}
        <Button onClick={() => setEditor({ transaction: null })}>Add transaction</Button>
      </PageHero>

      <Notice {...notice} onDismiss={dismiss} />
      <TransactionFilters
        categories={categories}
        filters={filters}
        onChange={updateFilters}
        onReset={resetFilters}
      />

      <div className="transactions-layout">
        <CategorySummary summary={summary} />
        <div className="transactions-layout__list">
          <AsyncContent hasData={hasData} loading={loading} error={error} onRetry={reload}>
            {transactions.length > 0 ? (
              <>
                <TransactionTable
                  transactions={transactions}
                  onEdit={(transaction) => setEditor({ transaction })}
                  onDelete={handleDelete}
                  deletingId={deletingId}
                />
                <div className="pagination">
                  <Button
                    variant="secondary"
                    disabled={pagination.page <= 1}
                    onClick={() => setPage(pagination.page - 1)}
                  >
                    Previous
                  </Button>
                  <span>
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <Button
                    variant="secondary"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => setPage(pagination.page + 1)}
                  >
                    Next
                  </Button>
                </div>
              </>
            ) : (
              <EmptyState
                title={hasActiveFilters ? "No matching transactions" : "No transactions yet"}
                message={
                  hasActiveFilters
                    ? "Try changing or clearing the filters."
                    : "Add your first income or expense to get started."
                }
              />
            )}
          </AsyncContent>
        </div>
      </div>

      {editor && (
        <Modal
          ref={editorModalRef}
          title={editor.transaction ? "Edit transaction" : "Add transaction"}
          onClose={() => setEditor(null)}
        >
          <TransactionForm
            categories={categories}
            transaction={editor.transaction}
            onSubmit={handleSave}
            onCancel={closeEditor}
          />
        </Modal>
      )}
    </>
  );
}
