// Form for adding or editing a transaction.

import { Button } from "../../components/Button.jsx";
import { Input } from "../../components/Input.jsx";
import { Notice } from "../../components/Notice.jsx";
import { Select } from "../../components/Select.jsx";
import { useForm } from "../../hooks/useForm.js";
import { TRANSACTION_TYPE_OPTIONS, TRANSACTION_TYPES, VALIDATION } from "../../utils/constants.js";
import { getToday, toTransactionInstant, transactionDateInputValue } from "../../utils/dates.js";
import { toOptions } from "../../utils/format.js";
import { validateTransaction } from "../../utils/validation.js";

const getInitialValues = (transaction) =>
  transaction
    ? {
        type: transaction.type,
        amount: String(transaction.amount),
        category: transaction.category,
        description: transaction.description,
        date: transactionDateInputValue(transaction.date),
      }
    : {
        type: TRANSACTION_TYPES.EXPENSE,
        amount: "",
        category: "",
        description: "",
        date: getToday(),
      };

export function TransactionForm({ categories, transaction, onSubmit, onCancel }) {
  const { values, errors, submitError, isSubmitting, setValue, handleChange, handleSubmit } =
    useForm({
      initialValues: getInitialValues(transaction),
      validate: validateTransaction,
      onSubmit: (formValues) =>
        onSubmit({
          ...formValues,
          amount: Number(formValues.amount),
          date: toTransactionInstant(formValues.date, transaction?.date),
        }),
    });

  const handleTypeChange = (event) => {
    handleChange(event);
    setValue("category", "");
  };

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <Notice message={submitError} />
      <div className="form__row">
        <Select
          label="Type"
          name="type"
          value={values.type}
          onChange={handleTypeChange}
          options={TRANSACTION_TYPE_OPTIONS}
          error={errors.type}
        />
        <Input
          label="Amount"
          name="amount"
          type="number"
          min={VALIDATION.MIN_AMOUNT}
          step={VALIDATION.AMOUNT_STEP}
          inputMode="decimal"
          value={values.amount}
          onChange={handleChange}
          error={errors.amount}
        />
      </div>
      <div className="form__row">
        <Select
          label="Category"
          name="category"
          value={values.category}
          onChange={handleChange}
          options={toOptions(categories[values.type])}
          placeholder="Choose a category"
          error={errors.category}
        />
        <Input
          label="Date"
          name="date"
          type="date"
          max={getToday()}
          value={values.date}
          onChange={handleChange}
          error={errors.date}
        />
      </div>
      <Input
        label="Description (optional)"
        name="description"
        maxLength={VALIDATION.DESCRIPTION_MAX_LENGTH}
        value={values.description}
        onChange={handleChange}
        error={errors.description}
      />
      <div className="form__actions">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {transaction ? "Save changes" : "Add transaction"}
        </Button>
      </div>
    </form>
  );
}
