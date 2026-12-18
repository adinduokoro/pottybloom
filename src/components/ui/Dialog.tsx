"use client";
import { useEffect, useRef } from "react";

type Props = {
  open: boolean; onClose: () => void; label: string;
  side?: "right" | "left" | "center"; children: React.ReactNode;
};

/** Native <dialog>: gives a real focus trap, Esc to close, inert background and focus restore. */
export function Dialog({ open, onClose, label, side = "center", children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (open && !d.open) { d.showModal(); document.documentElement.style.overflow = "hidden"; }
    if (!open && d.open) d.close();
    return () => { document.documentElement.style.overflow = ""; };
  }, [open]);

  const pos =
    side === "right" ? "fixed inset-y-0 right-0 h-dvh w-full max-w-md anim-right"
    : side === "left" ? "fixed inset-y-0 left-0 h-dvh w-[88vw] max-w-sm anim-left"
    : "fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-lg max-h-[85dvh] anim-fade";
  return (
    <dialog
      ref={ref} aria-label={label} className="pb-dialog"
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      style={{ position: "fixed", inset: 0, width: "100%", height: "100%" }}
    >
      {open && (
        <div className={`${pos} flex flex-col overflow-hidden bg-cream shadow-2xl ${side === "center" ? "rounded-3xl" : ""}`}>
          {children}
        </div>
      )}
    </dialog>
  );
}

export function CloseButton({ onClick, label = "Close" }: { onClick: () => void; label?: string }) {
  return (
    <button onClick={onClick} aria-label={label} className="grid size-11 place-items-center rounded-full text-deep hover:bg-sage-tint">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M5 5l14 14M19 5L5 19" /></svg>
    </button>
  );
}
