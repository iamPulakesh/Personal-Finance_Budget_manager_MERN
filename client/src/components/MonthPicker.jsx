// Previous / next month switcher.

import { formatMonth, shiftMonth } from "../utils/dates.js";
import { Button } from "./Button.jsx";

export function MonthPicker({ value, onChange }) {
  return (
    <div className="month-picker">
      <Button
        variant="secondary"
        aria-label="Previous month"
        onClick={() => onChange(shiftMonth(value, -1))}
      >
        ‹
      </Button>
      <span className="month-picker__label" aria-live="polite">
        {formatMonth(value)}
      </span>
      <Button
        variant="secondary"
        aria-label="Next month"
        onClick={() => onChange(shiftMonth(value, 1))}
      >
        ›
      </Button>
    </div>
  );
}
