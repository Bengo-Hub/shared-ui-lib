/** What happened when a card was shared. */
export type RecapShareResult = 'shared' | 'downloaded' | 'cancelled' | 'failed';

interface ShareNavigator {
  canShare?: (data: { files?: File[] }) => boolean;
  share?: (data: { files?: File[]; title?: string; text?: string; url?: string }) => Promise<void>;
}

/**
 * Shares an exported card image through the phone's share sheet (WhatsApp Status, Instagram),
 * or downloads it where the browser cannot share files. A user closing the sheet is
 * "cancelled", never an error.
 */
export async function shareRecapImage(
  blob: Blob,
  fileName: string,
  opts: { title?: string; text?: string; url?: string } = {},
): Promise<RecapShareResult> {
  const nav = (typeof navigator !== 'undefined' ? navigator : undefined) as ShareNavigator | undefined;
  const file = typeof File !== 'undefined' ? new File([blob], fileName, { type: 'image/png' }) : null;
  if (file && nav?.share && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: opts.title, text: opts.text, url: opts.url });
      return 'shared';
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return 'cancelled';
      // Some browsers refuse files at the last moment; fall through to a download.
    }
  }
  return downloadBlob(blob, fileName) ? 'downloaded' : 'failed';
}

/** Saves a blob as a file through a temporary link. */
export function downloadBlob(blob: Blob, fileName: string): boolean {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return false;
  const url = URL.createObjectURL(blob);
  try {
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    return true;
  } catch {
    return false;
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }
}
