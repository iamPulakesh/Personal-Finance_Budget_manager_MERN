// Success or error banner that can be dismissed.

export function Notice({ type = "error", message, onDismiss }) {
  if (!message) return null;

  return (
    <div className={`notice notice--${type}`} role={type === "error" ? "alert" : "status"}>
      <span>{message}</span>
      {onDismiss && (
        <button type="button" className="icon-btn" aria-label="Dismiss" onClick={onDismiss}>
          ×
        </button>
      )}
    </div>
  );
}
