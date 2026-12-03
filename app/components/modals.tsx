"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "@/app/components/button";
import { Card } from "@/app/components/cards";
import { body,  pixel } from "@/app/context/fonts";

type Tone = "default" | "danger" | "warning" | "success";

// Full class strings so Tailwind can detect them
const TONES: Record<Tone, { title: string; bubble: string }> = {
  default: { title: "text-[var(--cipher-primary)]", bubble: "bg-violet-100 text-[var(--cipher-primary)]" },
  danger: { title: "text-rose-500", bubble: "bg-rose-100 text-rose-500" },
  warning: { title: "text-amber-500", bubble: "bg-amber-100 text-amber-600" },
  success: { title: "text-emerald-500", bubble: "bg-emerald-100 text-emerald-600" },
};

export type ModalProps = {
  open: boolean;
  /** Called on Escape, backdrop click and the X button (only when `dismissible`). */
  onClose: () => void;
  title: string;
  /** Body text */
  children?: ReactNode;
  /** A lucide icon, e.g. <HeartCrack />. Shown in a tinted circle unless `illustration` is set. */
  icon?: ReactNode;
  /** Custom artwork. Takes priority over `icon`. */
  illustration?: ReactNode;
  tone?: Tone;
  /** Primary button label. Default: "CONTINUE" */
  actionLabel?: string;
  /** Primary button handler. Default: onClose */
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  /** false = no X, no Escape, no backdrop close (forces a button choice). Default: true */
  dismissible?: boolean;
};

export function Modal({
  open,
  onClose,
  title,
  children,
  icon,
  illustration,
  tone = "default",
  actionLabel = "CONTINUE",
  onAction,
  secondaryLabel,
  onSecondary,
  dismissible = true,
}: ModalProps) {
  const titleId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) {
      setShown(false);
      return;
    }
    const raf = requestAnimationFrame(() => setShown(true));
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && dismissible) {
        e.stopPropagation();
        closeRef.current();
        return;
      }
      if (e.key === "Tab" && ref.current) {
        const items = ref.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        );
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus?.();
    };
  }, [open, dismissible]);

  if (!open) return null;
  const t = TONES[tone];

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-200 ${
        shown ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Backdrop */}
      <div
        aria-hidden
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={dismissible ? onClose : undefined}
      />

      {/* Dialog */}
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`relative max-h-[90dvh] w-full max-w-[min(520px,100%)] overflow-y-auto rounded-3xl bg-white p-6 text-center text-neutral-900 shadow-[0_20px_60px_rgba(0,0,0,0.5)] outline-none transition duration-200 sm:p-8 ${
          shown ? "translate-y-0 scale-100" : "translate-y-2 scale-95"
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <h2
            id={titleId}
            className={`${body.className} text-left text-2xl font-bold sm:text-3xl ${t.title}`}
          >
            {title}
          </h2>
          {dismissible && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="-mr-2 -mt-1 rounded-full p-2 text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--cipher-primary)]"
            >
              <X aria-hidden className="h-5 w-5" />
            </button>
          )}
        </div>

        {(illustration || icon) && (
          <div className="my-6 flex justify-center">
            {illustration ?? (
              <div
                aria-hidden
                className={`flex h-24 w-24 items-center justify-center rounded-full ${t.bubble} [&>svg]:h-12 [&>svg]:w-12`}
              >
                {icon}
              </div>
            )}
          </div>
        )}

        <div className={`${body.className} mx-auto max-w-md text-sm leading-relaxed sm:text-base`}>
          {children}
        </div>

        <div className="mt-8 flex flex-col-reverse items-center justify-center gap-4 sm:flex-row sm:gap-6">
          {secondaryLabel && (
            <button
              type="button"
              onClick={onSecondary ?? onClose}
              className={`${pixel.className} px-2 py-2 text-[10px] tracking-[0.2em] text-neutral-500 transition hover:text-[var(--cipher-primary)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--cipher-primary)]`}
            >
              {secondaryLabel}
            </button>
          )}
          <Button onClick={onAction ?? onClose}>{actionLabel}</Button>
        </div>
      </div>
    </div>
  );
}

/** Two tilted cards over a soft shadow, as in the "How to play" design. */
export function CardsIllustration() {
  return (
    <div aria-hidden className="relative flex h-40 w-56 items-center justify-center">
      <div className="absolute bottom-1 h-4 w-44 rounded-full bg-violet-200" />
      <div className="relative z-10 -mr-3 w-[5.5rem] -rotate-[10deg]">
        <Card text="13 - 4" color="#8b5bd6" disabled tabIndex={-1} />
      </div>
      <div className="relative z-10 w-[5.5rem] translate-y-2 rotate-[8deg]">
        <Card text="13 - 4" color="#5b8dd6" disabled tabIndex={-1} />
      </div>
    </div>
  );
}

export default Modal;