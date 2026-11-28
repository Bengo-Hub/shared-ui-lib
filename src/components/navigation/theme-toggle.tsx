'use client';

import { useEffect, useState } from 'react';

export interface ThemeToggleButtonProps {
  /**
   * Controlled mode: whether dark mode is on. Pass it together with `onToggle` when the app runs
   * its own theme source (next-themes: `isDark={resolvedTheme === 'dark'}`,
   * `onToggle={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}`).
   * Left out, the button manages the `dark` class on `<html>` itself and remembers the choice in
   * localStorage under `theme`, the same key and class next-themes uses.
   */
  isDark?: boolean;
  onToggle?: () => void;
  /** Accessible name. Defaults to "Dark mode"; the pressed state tells whether it is on. */
  label?: string;
  /** Show the label text next to the icon. */
  showLabel?: boolean;
  className?: string;
}

function readDocumentDark(): boolean {
  if (typeof document === 'undefined') return false;
  return document.documentElement.classList.contains('dark');
}

function writeDocumentDark(dark: boolean) {
  const root = document.documentElement;
  root.classList.toggle('dark', dark);
  root.style.colorScheme = dark ? 'dark' : 'light';
  try {
    window.localStorage.setItem('theme', dark ? 'dark' : 'light');
  } catch {
    // Storage blocked (private mode, sandboxed frame): the class change still applies.
  }
}

/** A 44px dark-mode switch used in the AppSidebar account card, also usable on its own. */
export function ThemeToggleButton({ isDark, onToggle, label = 'Dark mode', showLabel = false, className = '' }: ThemeToggleButtonProps) {
  const controlled = isDark !== undefined && !!onToggle;
  const [ownDark, setOwnDark] = useState(false);

  useEffect(() => {
    if (controlled) return;
    setOwnDark(readDocumentDark());
  }, [controlled]);

  const dark = controlled ? !!isDark : ownDark;

  const toggle = () => {
    if (controlled) {
      onToggle!();
      return;
    }
    const next = !readDocumentDark();
    writeDocumentDark(next);
    setOwnDark(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={showLabel ? undefined : label}
      title={label}
      className={`inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-xl px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${className}`}
    >
      {dark ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
      {showLabel && <span>{label}</span>}
    </button>
  );
}

function MoonIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

function SunIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}
