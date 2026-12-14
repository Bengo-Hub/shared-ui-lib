'use client';

import { useEffect, useId, type ReactNode } from 'react';

export interface SignatureDialogProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  /** alertdialog for confirmations: no close on backdrop click. */
  role?: 'dialog' | 'alertdialog';
  /** Block closing while a call is in flight. */
  busy?: boolean;
  className?: string;
  children?: ReactNode;
  footer?: ReactNode;
}

/**
 * A small modal used by the signature components, in the same style as the library's other
 * modals (Tailwind with the host's shadcn tokens). Escape closes it unless it is busy.
 */
export function SignatureDialog({
  open,
  onClose,
  title,
  description,
  role = 'dialog',
  busy = false,
  className,
  children,
  footer,
}: SignatureDialogProps) {
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      role={role}
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
    >
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => {
          if (role === 'dialog' && !busy) onClose();
        }}
      />
      <div
        className={
          className ??
          'relative z-50 mx-4 w-full max-w-md space-y-4 rounded-xl border border-border bg-card p-6 text-card-foreground shadow-lg'
        }
      >
        <div className="space-y-1">
          <h2 id={titleId} className="flex items-center gap-2 text-lg font-semibold">
            {title}
          </h2>
          {description && (
            <p id={descId} className="text-sm text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {children}
        {footer && <div className="flex flex-wrap justify-end gap-2 pt-2">{footer}</div>}
      </div>
    </div>
  );
}

export const signatureButtonClasses = {
  outline:
    'inline-flex items-center justify-center gap-1.5 rounded-md border border-input bg-background px-3 py-1.5 text-sm font-medium transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-50',
  primary:
    'inline-flex items-center justify-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50',
  ghost:
    'inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-50',
  danger:
    'inline-flex items-center justify-center gap-1.5 rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:pointer-events-none disabled:opacity-50',
  dangerOutline:
    'inline-flex items-center justify-center gap-1.5 rounded-md border border-input bg-background px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 hover:text-red-700 disabled:pointer-events-none disabled:opacity-50 dark:hover:bg-red-950/40',
} as const;
