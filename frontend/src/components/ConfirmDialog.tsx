"use client";

import { useEffect, useRef } from "react";
import { Button, ErrorBox } from "./ui";

type Props = {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  busy?: boolean;
  error?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

// Render this only while it should be open. The native <dialog> gives us the hard parts for free:
// showModal() keeps keyboard focus inside, blocks the page behind it and closes on Escape.
export default function ConfirmDialog({ title, message, confirmLabel, cancelLabel, busy, error = "", onConfirm, onCancel }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-title"
      aria-describedby="confirm-message"
      // Escape fires "cancel". We let React close the dialog, so state and screen can't disagree.
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onCancel();
      }}
      // Browsers can force-close on a second Escape. Keep the state in step if that happens.
      onClose={(e) => !e.currentTarget.open && onCancel()}
      // The dialog has no padding of its own, so a click directly on it can only be the backdrop.
      onClick={(e) => e.target === e.currentTarget && !busy && onCancel()}
      className="m-auto w-[calc(100%-2rem)] max-w-sm overflow-hidden rounded-3xl bg-white text-ink shadow-lift backdrop:bg-ink/50"
    >
      <div aria-hidden="true" className="checkerboard h-6" />
      <div className="flex flex-col gap-3 p-6 text-center">
        <h2 id="confirm-title" className="font-display text-2xl">{title}</h2>
        <p id="confirm-message" className="text-stone-600">{message}</p>
        <ErrorBox message={error} />
        <div className="mt-2 flex justify-center gap-3">
          {/* First in the DOM, so the safe choice gets focus when the dialog opens. */}
          <Button variant="secondary" disabled={busy} onClick={onCancel}>{cancelLabel}</Button>
          <Button disabled={busy} onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </dialog>
  );
}
