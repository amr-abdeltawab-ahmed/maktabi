"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cx } from "./cx";

type Props = { open: boolean; onClose: () => void; label: string; className?: string; children: ReactNode };

/** A native modal dialog: the browser traps focus, closes on Esc and returns focus to the opener. */
export function Dialog({ open, onClose, label, className, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    if (open && !dialog.open) {
      dialog.showModal();
      // A body that is already loaded tried to take focus while the dialog was still closed.
      dialog.querySelector("input")?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog ref={ref} aria-label={label} onClose={onClose} onClick={(e) => e.target === ref.current && ref.current.close()} className={cx("overlay", className)}>
      {open && <div>{children}</div>}
    </dialog>
  );
}
