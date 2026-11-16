// Form for setting a new budget or changing an existing budget's limit.

import { Button } from "../../components/Button.jsx";
import { Input } from "../../components/Input.jsx";
import { Notice } from "../../components/Notice.jsx";
import { Select } from "../../components/Select.jsx";
import { useForm } from "../../hooks/useForm.js";
import { VALIDATION } from "../../utils/constants.js";
import { toOptions } from "../../utils/format.js";
import { validateBudget } from "../../utils/validation.js";

export function BudgetForm({ categories, budget, onSubmit, onCancel }) {
  const { values, errors, submitError, isSubmitting, handleChange, handleSubmit } = useForm({
    initialValues: { category: budget?.category ?? "", limit: budget ? String(budget.limit) : "" },
    validate: validateBudget,
    onSubmit: ({ category, limit }) => onSubmit({ category, limit: Number(limit) }),
  });

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <Notice message={submitError} />
      <Select
        label="Expense category"
        name="category"
        value={values.category}
        onChange={handleChange}
        options={toOptions(categories)}
        placeholder="Choose a category"
        disabled={Boolean(budget)}
        error={errors.category}
      />
      <Input
        label="Monthly limit"
        name="limit"
        type="number"
        min={VALIDATION.MIN_AMOUNT}
        step={VALIDATION.AMOUNT_STEP}
        inputMode="decimal"
        value={values.limit}
        onChange={handleChange}
        error={errors.limit}
      />
      <div className="form__actions">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          Save budget
        </Button>
      </div>
    </form>
  );
}
