// A list of bill reminders with how soon each one is due, and optional pay, edit and delete.

import { Button } from "../../components/Button.jsx";
import { REMINDER_REPEATS, REMINDER_SOON_DAYS, REMINDER_STATUS } from "../../utils/constants.js";
import { formatDate, formatDueLabel, formatTime, getDaysUntil } from "../../utils/dates.js";
import { formatCurrency } from "../../utils/format.js";

function dueTone(reminder) {
  if (reminder.status === REMINDER_STATUS.PAID) return "paid";
  const days = getDaysUntil(reminder.dueDate);
  if (days < 0) return "overdue";
  if (days <= REMINDER_SOON_DAYS) return "soon";
  return "later";
}

export function ReminderList({ reminders, onPay, onEdit, onDelete, payingId, deletingId }) {
  return (
    <ul className="reminder-list">
      {reminders.map((reminder) => {
        const tone = dueTone(reminder);
        const isPaid = reminder.status === REMINDER_STATUS.PAID;
        return (
          <li key={reminder.id} className={`reminder-item reminder-item--${tone}`}>
            <div className="reminder-item__main">
              <span className="reminder-item__title">{reminder.title}</span>
              <span className="reminder-item__meta">
                {reminder.category}
                <span aria-hidden="true"> · </span>
                <span className="mono">
                  {formatDate(reminder.dueDate)}
                  {reminder.notifyTime ? `, ${formatTime(reminder.notifyTime)}` : ""}
                </span>
                <span aria-hidden="true"> · </span>
                <span className={`reminder-item__due reminder-item__due--${tone}`}>
                  {isPaid ? "Paid" : formatDueLabel(reminder.dueDate)}
                </span>
                {!isPaid && reminder.notifiedAt && (
                  <>
                    <span aria-hidden="true"> · </span>
                    Notified
                  </>
                )}
                {reminder.repeats === REMINDER_REPEATS.MONTHLY && (
                  <>
                    <span aria-hidden="true"> · </span>
                    Monthly
                  </>
                )}
              </span>
              {reminder.note && <span className="reminder-item__note">{reminder.note}</span>}
            </div>
            <span className="reminder-item__amount mono">{formatCurrency(reminder.amount)}</span>
            {(onPay || onEdit || onDelete) && (
              <div className="reminder-item__actions">
                {onPay && !isPaid && (
                  <Button
                    variant="secondary"
                    isLoading={payingId === reminder.id}
                    onClick={() => onPay(reminder)}
                  >
                    Mark paid
                  </Button>
                )}
                {onEdit && !isPaid && (
                  <Button variant="secondary" onClick={() => onEdit(reminder)}>
                    Edit
                  </Button>
                )}
                {onDelete && (
                  <Button
                    variant="secondary"
                    isLoading={deletingId === reminder.id}
                    onClick={() => onDelete(reminder)}
                  >
                    Delete
                  </Button>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
