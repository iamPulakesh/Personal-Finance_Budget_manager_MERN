// Small coloured label for statuses and transaction types.

// tone: "success" | "warning" | "danger"
export function Badge({ tone, children }) {
  return <span className={`badge badge--${tone}`}>{children}</span>;
}
