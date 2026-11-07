export function Card({ title, action, children }) {
  return (
    <section className="panel">
      <header className="panel__header">
        <h2>{title}</h2>
        {action}
      </header>
      {children}
    </section>
  );
}
