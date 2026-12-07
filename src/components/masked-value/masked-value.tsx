'use client';

import { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Loader2 } from 'lucide-react';

export interface MaskedValueProps {
  /** What everyone sees, e.g. "+254******051". */
  masked: string;
  /**
   * Whether the signed-in user may see the full value. Decide it from the user's role or
   * permission; when false no eye button is rendered at all.
   */
  canReveal?: boolean;
  /**
   * Fetches the full value from the server. The full value is never part of a list payload,
   * so each reveal is a permission-checked call the server can record.
   */
  onReveal?: () => Promise<string>;
  /** Hide the full value again after this many milliseconds. Default 30 s; 0 keeps it shown. */
  hideAfterMs?: number;
  className?: string;
  /** Classes for the value text (defaults to a small monospace code style). */
  valueClassName?: string;
  /** Accessible labels, so hosts can translate them. */
  labels?: { show?: string; hide?: string; failed?: string };
}

/**
 * A masked contact value (phone, email) with an eye button that reveals the full value for
 * users allowed to see it. Users without the right see the mask and no button.
 */
export function MaskedValue({
  masked,
  canReveal = false,
  onReveal,
  hideAfterMs = 30_000,
  className,
  valueClassName,
  labels,
}: MaskedValueProps) {
  const [full, setFull] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  // A different row (new masked value) starts hidden again.
  useEffect(() => {
    setFull(null);
    setFailed(false);
  }, [masked]);

  const showLabel = labels?.show ?? 'Show full value';
  const hideLabel = labels?.hide ?? 'Hide value';
  const failedLabel = labels?.failed ?? 'Could not show the value';

  async function toggle() {
    if (full !== null) {
      setFull(null);
      return;
    }
    if (!onReveal || loading) return;
    setLoading(true);
    setFailed(false);
    try {
      const value = await onReveal();
      setFull(value);
      if (hideAfterMs > 0) {
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setFull(null), hideAfterMs);
      }
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  const shown = full ?? masked;
  const allowed = canReveal && !!onReveal;

  return (
    <span className={className ?? 'inline-flex items-center gap-1.5'}>
      <code className={valueClassName ?? 'text-xs'} aria-live="polite">
        {shown}
      </code>
      {allowed && (
        <button
          type="button"
          onClick={toggle}
          disabled={loading}
          aria-label={full !== null ? hideLabel : showLabel}
          title={failed ? failedLabel : full !== null ? hideLabel : showLabel}
          aria-pressed={full !== null}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-current opacity-70 transition hover:bg-black/5 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40 dark:hover:bg-white/10"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : full !== null ? (
            <EyeOff className="h-4 w-4" aria-hidden />
          ) : (
            <Eye className={failed ? 'h-4 w-4 text-red-600' : 'h-4 w-4'} aria-hidden />
          )}
        </button>
      )}
    </span>
  );
}
