import { useState } from "react";
import { AsyncContent } from "../components/AsyncContent.jsx";
import { Button } from "../components/Button.jsx";
import { EmptyState } from "../components/EmptyState.jsx";
import { Modal } from "../components/Modal.jsx";
import { Notice } from "../components/Notice.jsx";
import { PageHero } from "../components/PageHero.jsx";
import { DeleteConfirmModal } from "../features/transactions/DeleteConfirmModal.jsx";
import { TransactionFilters } from "../features/transactions/TransactionFilters.jsx";
import { TransactionForm } from "../features/transactions/TransactionForm.jsx";
import { TransactionTable } from "../features/transactions/TransactionTable.jsx";
import { useCategories } from "../hooks/useCategories.js";
import { useNotice } from "../hooks/useNotice.js";
import { useTransactions } from "../hooks/useTransactions.js";

export default function Transactions() {
  const categories = useCategories();
  const { notice, showSuccess, showError, dismiss } = useNotice();
  const {
    transactions,
    pagination,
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
  const [transactionToDelete, setTransactionToDelete] = useState(null);

  const handleSave = async (payload) => {
    const isEditing = Boolean(editor.transaction);
    if (isEditing) await update(editor.transaction.id, payload);
    else await create(payload);
    setEditor(null);
    showSuccess(isEditing ? "Transaction updated" : "Transaction added");
  };

  const handleDelete = async () => {
    await remove(transactionToDelete.id);
    setTransactionToDelete(null);
    showSuccess("Transaction deleted");
  };

  const hasActiveFilters = Object.values(filters).some(Boolean);

  return (
    <>
      <PageHero
        title="Every rupee, written down"
        description="What came in and what went out. Filter it, edit it, delete it."
      >
        <Button onClick={() => setEditor({ transaction: null })}>Add transaction</Button>
      </PageHero>

      <Notice {...notice} onDismiss={dismiss} />
      <TransactionFilters
        categories={categories}
        filters={filters}
        onChange={updateFilters}
        onReset={resetFilters}
      />

      <AsyncContent hasData={hasData} loading={loading} error={error} onRetry={reload}>
        {transactions.length > 0 ? (
          <>
            <TransactionTable
              transactions={transactions}
              onEdit={(transaction) => setEditor({ transaction })}
              onDelete={setTransactionToDelete}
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

      {editor && (
        <Modal
          title={editor.transaction ? "Edit transaction" : "Add transaction"}
          onClose={() => setEditor(null)}
        >
          <TransactionForm
            categories={categories}
            transaction={editor.transaction}
            onSubmit={handleSave}
            onCancel={() => setEditor(null)}
          />
        </Modal>
      )}

      {transactionToDelete && (
        <DeleteConfirmModal
          transaction={transactionToDelete}
          onConfirm={handleDelete}
          onCancel={() => setTransactionToDelete(null)}
        />
      )}
    </>
  );
}
