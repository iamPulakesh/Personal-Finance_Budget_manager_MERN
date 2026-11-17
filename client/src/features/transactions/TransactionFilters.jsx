// Type, category, month and date-range filters for the transaction list.

import { Button } from "../../components/Button.jsx";
import { Input } from "../../components/Input.jsx";
import { Select } from "../../components/Select.jsx";
import { TRANSACTION_TYPE_OPTIONS } from "../../utils/constants.js";
import { getToday, withRangeEnd, withRangeStart } from "../../utils/dates.js";
import { toOptions } from "../../utils/format.js";

export function TransactionFilters({ categories, filters, onChange, onReset }) {
  const allCategories = [...new Set([...categories.income, ...categories.expense])];
  // with a type picked, only that type's categories are offered
  const categoryOptions = filters.type ? categories[filters.type] : allCategories;
  const today = getToday();

  const handleChange = (event) => onChange({ [event.target.name]: event.target.value });

  // drop the selected category if it does not belong to the new type
  const handleTypeChange = (event) => {
    const type = event.target.value;
    const keepsCategory = !type || categories[type].includes(filters.category);
    onChange({ type, category: keepsCategory ? filters.category : "" });
  };

  // a month and a date range would fight each other, so picking one clears the other

  const handleMonthChange = (event) => {
    const month = event.target.value;
    onChange(month ? { month, from: "", to: "" } : { month });
  };

  // the helpers keep the range in order: a "From" after "To" moves "To" along, and vice versa
  const handleFromChange = (event) => {
    const from = event.target.value;
    onChange(from ? { ...withRangeStart(filters, from), month: "" } : { from });
  };

  const handleToChange = (event) => {
    const to = event.target.value;
    onChange(to ? { ...withRangeEnd(filters, to), month: "" } : { to });
  };

  return (
    <div className="filters">
      <Select
        label="Type"
        name="type"
        value={filters.type}
        onChange={handleTypeChange}
        options={TRANSACTION_TYPE_OPTIONS}
        placeholder="All types"
      />
      <Select
        label="Category"
        name="category"
        value={filters.category}
        onChange={handleChange}
        options={toOptions(categoryOptions)}
        placeholder="All categories"
      />
      <Input
        label="Month"
        name="month"
        type="month"
        value={filters.month}
        onChange={handleMonthChange}
      />
      <Input
        label="From"
        name="from"
        type="date"
        max={filters.to || today}
        value={filters.from}
        onChange={handleFromChange}
      />
      <Input
        label="To"
        name="to"
        type="date"
        min={filters.from || undefined}
        max={today}
        value={filters.to}
        onChange={handleToChange}
      />
      <Button variant="secondary" onClick={onReset}>
        Clear filters
      </Button>
    </div>
  );
}
