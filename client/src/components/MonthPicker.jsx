// Month switcher: pick any month and year from the calendar, or step with the arrows.

import { shiftMonth } from "../utils/dates.js";
import { Button } from "./Button.jsx";

// open the calendar on any click, not only on the small icon (Chrome / Edge)
function openPicker(event) {
  try {
    event.currentTarget.showPicker?.();
  } catch {
    // some browsers refuse; the input still works by typing or via its icon
  }
}

export function MonthPicker({ value, onChange }) {
  // the input can be cleared with Delete/Backspace; a month is always needed here
  const handlePick = (event) => {
    if (event.target.value) onChange(event.target.value);
  };

  return (
    <div className="month-picker">
      <Button
        variant="secondary"
        aria-label="Previous month"
        onClick={() => onChange(shiftMonth(value, -1))}
      >
        ‹
      </Button>
      <input
        type="month"
        className="month-picker__input"
        aria-label="Month"
        value={value}
        onChange={handlePick}
        onClick={openPicker}
      />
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
