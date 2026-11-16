// Generic data loading with loading, error and reload states.

import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "../utils/format.js";

// `fetcher` must be wrapped in useCallback. Old data is kept while refetching.
export function useFetch(fetcher) {
  const [state, setState] = useState({ data: null, error: "", loading: true });
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    setState((previous) => ({ ...previous, error: "", loading: true }));

    fetcher()
      .then((data) => isCurrent && setState({ data, error: "", loading: false }))
      .catch(
        (error) =>
          isCurrent &&
          setState((previous) => ({ ...previous, error: getErrorMessage(error), loading: false })),
      );

    return () => {
      isCurrent = false;
    };
  }, [fetcher, reloadCount]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  return { ...state, reload };
}
