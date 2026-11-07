import { useState } from "react";
import { Button } from "../../components/Button.jsx";
import { Modal } from "../../components/Modal.jsx";
import { Notice } from "../../components/Notice.jsx";
import { formatCurrency, getErrorMessage } from "../../utils/format.js";

export function DeleteConfirmModal({ transaction, onConfirm, onCancel }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  const handleConfirm = async () => {
    setIsDeleting(true);
    setError("");
    try {
      await onConfirm();
    } catch (deleteError) {
      setError(getErrorMessage(deleteError));
      setIsDeleting(false);
    }
  };

  return (
    <Modal title="Delete transaction?" onClose={onCancel}>
      <div className="form">
        <Notice message={error} />
        <p>
          This will permanently remove the {transaction.category} transaction of{" "}
          <strong>{formatCurrency(transaction.amount)}</strong>.
        </p>
        <div className="form__actions">
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="danger" isLoading={isDeleting} onClick={handleConfirm}>
            Delete
          </Button>
        </div>
      </div>
    </Modal>
  );
}
