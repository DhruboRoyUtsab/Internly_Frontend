'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/cn';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Buttons, right-aligned at the bottom. */
  footer?: ReactNode;
  /** `drawer` slides in from the right, as in the verification review screen. */
  variant?: 'dialog' | 'drawer';
}

/** Built on <dialog>, which handles focus, Escape and the page behind it. */
export function Modal({ open, onClose, title, children, footer, variant = 'dialog' }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // Only the backdrop: clicks inside land on the panel below.
        if (event.target === event.currentTarget) onClose();
      }}
      className={cn(
        'max-w-none overflow-hidden bg-surface text-ink shadow-overlay backdrop:bg-ink/50',
        variant === 'dialog'
          ? 'm-auto max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] rounded-lg sm:w-[480px]'
          : 'mr-0 ml-auto h-dvh max-h-none w-full sm:w-[520px]',
      )}
    >
      <div className="flex h-full max-h-[inherit] flex-col gap-5 overflow-y-auto p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-h2">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-m-2 grid size-10 shrink-0 place-items-center rounded-sm text-caption hover:bg-page"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="flex-1">{children}</div>
        {footer && (
          <div
            className={cn(
              'flex flex-wrap justify-end gap-3',
              variant === 'drawer' &&
                'sticky -bottom-6 -mx-6 -mb-6 border-t border-line bg-surface p-6',
            )}
          >
            {footer}
          </div>
        )}
      </div>
    </dialog>
  );
}
