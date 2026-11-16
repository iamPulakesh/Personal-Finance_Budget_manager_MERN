// Message shown when a list or chart has nothing to show.

export function EmptyState({ title, message, children }) {
  return (
    <div className="empty-state">
      <h3>{title}</h3>
      <p>{message}</p>
      {children}
    </div>
  );
}
