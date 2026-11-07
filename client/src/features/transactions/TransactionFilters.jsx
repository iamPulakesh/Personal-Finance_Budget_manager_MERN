import { Button } from "../../components/Button.jsx";
import { Input } from "../../components/Input.jsx";
import { Select } from "../../components/Select.jsx";
import { TRANSACTION_TYPE_OPTIONS } from "../../utils/constants.js";
import { toOptions } from "../../utils/format.js";

export function TransactionFilters({ categories, filters, onChange, onReset }) {
  const allCategories = [...new Set([...categories.income, ...categories.expense])];
  const handleChange = (event) => onChange({ [event.target.name]: event.target.value });

  return (
    <div className="filters">
      <Select
        label="Type"
        name="type"
        value={filters.type}
        onChange={handleChange}
        options={TRANSACTION_TYPE_OPTIONS}
        placeholder="All types"
      />
      <Select
        label="Category"
        name="category"
        value={filters.category}
        onChange={handleChange}
        options={toOptions(allCategories)}
        placeholder="All categories"
      />
      <Input
        label="Month"
        name="month"
        type="month"
        value={filters.month}
        onChange={handleChange}
      />
      <Button variant="secondary" onClick={onReset}>
        Clear filters
      </Button>
    </div>
  );
}
