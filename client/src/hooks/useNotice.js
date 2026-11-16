// A success or error message that hides itself after a few seconds.

import { useCallback, useEffect, useRef, useState } from "react";
import { NOTICE_DURATION_MS } from "../utils/constants.js";

export function useNotice() {
  const [notice, setNotice] = useState(null);
  const timerRef = useRef(null);

  const dismiss = useCallback(() => {
    clearTimeout(timerRef.current);
    setNotice(null);
  }, []);

  const show = useCallback((type, message) => {
    clearTimeout(timerRef.current);
    setNotice({ type, message });
    timerRef.current = setTimeout(() => setNotice(null), NOTICE_DURATION_MS);
  }, []);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const showSuccess = useCallback((message) => show("success", message), [show]);
  const showError = useCallback((message) => show("error", message), [show]);

  return { notice, showSuccess, showError, dismiss };
}
