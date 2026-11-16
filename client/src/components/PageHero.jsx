// Page heading with room for action buttons beside it.

export function PageHero({ title, description, children }) {
  return (
    <section className="hero">
      <div>
        <h1>{title}</h1>
        {description && <p className="lead">{description}</p>}
      </div>
      {children && <div className="hero__actions">{children}</div>}
    </section>
  );
}
