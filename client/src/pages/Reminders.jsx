// Reminders page: upcoming and overdue bills, plus the ones already marked paid.

import { useCallback, useEffect, useRef, useState } from "react";
import {
  createReminder,
  deleteReminder,
  listReminders,
  payReminder,
  updateReminder,
} from "../api/remindersApi.js";
import { AsyncContent } from "../components/AsyncContent.jsx";
import { Button } from "../components/Button.jsx";
import { EmptyState } from "../components/EmptyState.jsx";
import { Modal } from "../components/Modal.jsx";
import { Notice } from "../components/Notice.jsx";
import { PageHero } from "../components/PageHero.jsx";
import { ReminderForm } from "../features/reminders/ReminderForm.jsx";
import { ReminderList } from "../features/reminders/ReminderList.jsx";
import { useCategories } from "../hooks/useCategories.js";
import { useFetch } from "../hooks/useFetch.js";
import { useNotice } from "../hooks/useNotice.js";
import { useReminders } from "../hooks/useReminders.js";
import { REMINDER_STATUS } from "../utils/constants.js";
import { formatDate, getToday } from "../utils/dates.js";
import { getErrorMessage } from "../utils/format.js";
import { splitOpenReminders } from "../utils/reminders.js";

const VIEWS = Object.freeze({ OPEN: "open", PAID: "paid" });

export default function Reminders() {
  const { expense: expenseCategories } = useCategories();
  const { notice, showSuccess, showError, dismiss } = useNotice();
  const open = useReminders();
  const [view, setView] = useState(VIEWS.OPEN);

  const fetchPaid = useCallback(() => listReminders(REMINDER_STATUS.PAID), []);
  const paid = useFetch(fetchPaid);

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") {
        open.reload();
        paid.reload();
      }
    };
    document.addEventListener("visibilitychange", refresh);
    const timer = setInterval(refresh, 15000);
    return () => {
      document.removeEventListener("visibilitychange", refresh);
      clearInterval(timer);
    };
  }, [open.reload, paid.reload]);

  const [editor, setEditor] = useState(null);
  const [payingId, setPayingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const editorModalRef = useRef(null);
  const closeEditor = () => editorModalRef.current?.close();

  const { overdue, upcoming } = splitOpenReminders(open.reminders, getToday());

  const handleSave = async (values) => {
    const isEditing = Boolean(editor.reminder);
    if (isEditing) await updateReminder(editor.reminder.id, values);
    else await createReminder(values);
    open.reload();
    closeEditor();
    showSuccess(isEditing ? "Reminder updated" : "Reminder added");
  };

  const handlePay = async (reminder) => {
    setPayingId(reminder.id);
    try {
      const result = await payReminder(reminder.id);
      showSuccess(
        result.nextReminder
          ? `${reminder.title} marked as paid and added to this month's expenses. Next one is set for ${formatDate(result.nextReminder.dueDate)}.`
          : `${reminder.title} marked as paid and added to this month's expenses`,
      );
    } catch (payError) {
      showError(getErrorMessage(payError));
    } finally {
      setPayingId(null);
      open.reload();
      paid.reload();
    }
  };

  const handleDelete = async (reminder) => {
    setDeletingId(reminder.id);
    try {
      await deleteReminder(reminder.id);
      open.reload();
      paid.reload();
      showSuccess(`${reminder.title} deleted`);
    } catch (deleteError) {
      showError(getErrorMessage(deleteError));
    } finally {
      setDeletingId(null);
    }
  };

  const listActions = {
    onPay: handlePay,
    onEdit: (reminder) => setEditor({ reminder }),
    onDelete: handleDelete,
    payingId,
    deletingId,
  };

  return (
    <>
      <PageHero title="Reminders">
        <Button onClick={() => setEditor({ reminder: null })}>Add reminder</Button>
      </PageHero>

      <Notice {...notice} onDismiss={dismiss} />

      <div className="view-switch" aria-label="Reminder lists">
        <button
          type="button"
          aria-pressed={view === VIEWS.OPEN}
          className={`btn btn--secondary${view === VIEWS.OPEN ? " is-active" : ""}`}
          onClick={() => setView(VIEWS.OPEN)}
        >
          Open
          {open.overdueCount > 0 && (
            <span className="nav-count">
              {open.overdueCount}
              <span className="visually-hidden"> overdue</span>
            </span>
          )}
        </button>
        <button
          type="button"
          aria-pressed={view === VIEWS.PAID}
          className={`btn btn--secondary${view === VIEWS.PAID ? " is-active" : ""}`}
          onClick={() => setView(VIEWS.PAID)}
        >
          Paid
        </button>
      </div>

      {view === VIEWS.OPEN ? (
        <AsyncContent
          hasData={open.hasData}
          loading={open.loading}
          error={open.error}
          onRetry={open.reload}
        >
          {open.reminders.length > 0 ? (
            <>
              {overdue.length > 0 && (
                <section className="section">
                  <h2 className="group-title">Overdue</h2>
                  <ReminderList reminders={overdue} {...listActions} />
                </section>
              )}
              {upcoming.length > 0 && (
                <section className="section">
                  <h2 className="group-title">Coming up</h2>
                  <ReminderList reminders={upcoming} {...listActions} />
                </section>
              )}
            </>
          ) : (
            <EmptyState
              title="No reminders yet"
              message="Add a bill with its due date and it stays here until you mark it paid."
            />
          )}
        </AsyncContent>
      ) : (
        <AsyncContent
          hasData={paid.data !== null}
          loading={paid.loading}
          error={paid.error}
          onRetry={paid.reload}
        >
          {paid.data?.reminders.length > 0 ? (
            <section className="section">
              <ReminderList
                reminders={paid.data.reminders}
                onDelete={handleDelete}
                deletingId={deletingId}
              />
            </section>
          ) : (
            <EmptyState
              title="No paid reminders"
              message="Bills you mark as paid will be listed here."
            />
          )}
        </AsyncContent>
      )}

      {editor && (
        <Modal
          ref={editorModalRef}
          title={editor.reminder ? "Edit reminder" : "Add reminder"}
          onClose={() => setEditor(null)}
        >
          <ReminderForm
            categories={expenseCategories}
            reminder={editor.reminder}
            onSubmit={handleSave}
            onCancel={closeEditor}
          />
        </Modal>
      )}
    </>
  );
}
