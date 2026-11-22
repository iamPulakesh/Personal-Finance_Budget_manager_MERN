// Modal window built on the native <dialog> element.

import { useCallback, useEffect, useImperativeHandle, useRef } from "react";

// mounted = open; <dialog> handles focus and Escape.
// ref.current.close() plays the closing animation (phones only), then calls onClose.
export function Modal({ ref, title, onClose, children }) {
  const dialogRef = useRef(null);
  const isClosingRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const close = useCallback(async () => {
    const dialog = dialogRef.current;
    if (!dialog || isClosingRef.current) return;
    isClosingRef.current = true;

    dialog.classList.add("modal--closing");
    // no closing animation on desktop or with reduced motion, so this resolves straight away
    const animations = dialog.getAnimations?.() ?? [];
    await Promise.allSettled(animations.map((animation) => animation.finished));
    onClose();
  }, [onClose]);

  useImperativeHandle(ref, () => ({ close }), [close]);

  const handleCancel = (event) => {
    event.preventDefault();
    close();
  };

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) close();
  };

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-label={title}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
    >
      <div className="modal__content">
        <header className="modal__header">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" aria-label="Close" onClick={close}>
            ×
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
