// Form for adding a bill reminder or changing one that is still unpaid.

import { Button } from "../../components/Button.jsx";
import { Input } from "../../components/Input.jsx";
import { Notice } from "../../components/Notice.jsx";
import { Select } from "../../components/Select.jsx";
import { useForm } from "../../hooks/useForm.js";
import { REMINDER_REPEATS, VALIDATION } from "../../utils/constants.js";
import { getToday, toDateInputValue } from "../../utils/dates.js";
import { toOptions } from "../../utils/format.js";
import { validateReminder } from "../../utils/validation.js";

const getInitialValues = (reminder) =>
  reminder
    ? {
        title: reminder.title,
        amount: String(reminder.amount),
        category: reminder.category,
        dueDate: toDateInputValue(reminder.dueDate),
        notifyTime: reminder.notifyTime ?? "09:00",
        note: reminder.note,
        repeats: reminder.repeats,
      }
    : {
        title: "",
        amount: "",
        category: "",
        dueDate: "",
        notifyTime: "09:00",
        note: "",
        repeats: REMINDER_REPEATS.NONE,
      };

export function ReminderForm({ categories, reminder, onSubmit, onCancel }) {
  const { values, errors, submitError, isSubmitting, setValue, handleChange, handleSubmit } =
    useForm({
      initialValues: getInitialValues(reminder),
      validate: (formValues) => validateReminder(formValues, reminder?.dueDate),
      onSubmit: (formValues) =>
        onSubmit({
          title: formValues.title.trim(),
          amount: Number(formValues.amount),
          category: formValues.category,
          dueDate: formValues.dueDate,
          notifyTime: formValues.notifyTime.slice(0, 5),
          note: formValues.note.trim(),
          repeats: formValues.repeats,
        }),
    });

  const today = getToday();

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <Notice message={submitError} />
      <Input
        label="Bill name"
        name="title"
        maxLength={VALIDATION.REMINDER_TITLE_MAX_LENGTH}
        value={values.title}
        onChange={handleChange}
        error={errors.title}
      />
      <div className="form__row">
        <Input
          label="Amount to pay"
          name="amount"
          type="number"
          min={VALIDATION.MIN_AMOUNT}
          step={VALIDATION.AMOUNT_STEP}
          inputMode="decimal"
          value={values.amount}
          onChange={handleChange}
          error={errors.amount}
        />
        <Select
          label="Category"
          name="category"
          value={values.category}
          onChange={handleChange}
          options={toOptions(categories)}
          placeholder="Choose a category"
          error={errors.category}
        />
      </div>
      <div className="form__row">
        <Input
          label="Due date"
          name="dueDate"
          type="date"
          min={values.dueDate && values.dueDate < today ? undefined : today}
          value={values.dueDate}
          onChange={handleChange}
          error={errors.dueDate}
        />
        <Input
          label="Notify at"
          name="notifyTime"
          type="time"
          step="60"
          value={values.notifyTime}
          onChange={handleChange}
          error={errors.notifyTime}
        />
      </div>
      <p className="check__hint">Telegram is sent at this time on the due date (India time).</p>
      <Input
        label="Note (optional)"
        name="note"
        maxLength={VALIDATION.DESCRIPTION_MAX_LENGTH}
        value={values.note}
        onChange={handleChange}
        error={errors.note}
      />
      <label className="check">
        <input
          type="checkbox"
          checked={values.repeats === REMINDER_REPEATS.MONTHLY}
          onChange={(event) =>
            setValue(
              "repeats",
              event.target.checked ? REMINDER_REPEATS.MONTHLY : REMINDER_REPEATS.NONE,
            )
          }
        />
        <span>
          Repeat every month
          {values.repeats === REMINDER_REPEATS.MONTHLY && (
            <span className="check__hint">
              After you mark it paid, the next month's reminder is added.
            </span>
          )}
        </span>
      </label>
      <div className="form__actions">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {reminder ? "Save changes" : "Add reminder"}
        </Button>
      </div>
    </form>
  );
}
