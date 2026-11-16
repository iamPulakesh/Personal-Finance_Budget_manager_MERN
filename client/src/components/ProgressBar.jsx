// Accessible progress bar, coloured by budget status.

const MAX_PERCENT = 100;

export function ProgressBar({ percent, status, label }) {
  return (
    <div
      className="progress"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={MAX_PERCENT}
      aria-valuenow={Math.min(Math.round(percent), MAX_PERCENT)}
    >
      <div
        className={`progress__fill progress__fill--${status}`}
        style={{ width: `${Math.min(percent, MAX_PERCENT)}%` }}
      />
    </div>
  );
}
