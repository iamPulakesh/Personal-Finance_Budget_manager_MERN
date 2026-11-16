// Shows a spinner, an error with a retry button, or the content.

import { Button } from "./Button.jsx";
import { Notice } from "./Notice.jsx";
import { Spinner } from "./Spinner.jsx";

export function AsyncContent({ hasData, loading, error, onRetry, children }) {
  if (!hasData && loading) return <Spinner />;

  if (error) {
    return (
      <div className="section stack">
        <Notice type="error" message={error} />
        <div>
          <Button variant="secondary" onClick={onRetry}>
            Try again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={loading ? "is-refreshing" : undefined} aria-busy={loading}>
      {children}
    </div>
  );
}
