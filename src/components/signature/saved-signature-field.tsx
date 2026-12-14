'use client';

import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { CheckCircle2, Loader2, PenLine, Save, Trash2, Upload, X } from 'lucide-react';
import { SignaturePad, type SignaturePadHandle } from './signature-pad';
import { SignatureDialog, signatureButtonClasses as btn } from './signature-dialog';
import { SIGNATURE_UPLOAD_ACCEPT, imageFileToPngDataUrl } from './signature-image';
import { useMySignature } from './use-my-signature';
import type { SignatureApiConfig } from './signature-api';

/** What capture mode hands the parent form. */
export interface SignatureCaptureValue {
  /** True when the user keeps the signature already saved on their account. */
  useSaved: boolean;
  /** A new signature (trimmed PNG data URL) when the user drew or uploaded one. */
  dataUrl?: string;
  /** The user wants the new signature saved to their account for next time. */
  saveToProfile: boolean;
}

/** True when the value is enough to sign with. */
export function isSignatureCaptureReady(value: SignatureCaptureValue | null | undefined): boolean {
  return !!value && (value.useSaved || !!value.dataUrl);
}

export interface SavedSignatureFieldProps extends SignatureApiConfig {
  /**
   * capture (default): part of an approval or signing form; reports the choice through
   * onChange and saves nothing itself.
   * manage: a profile card that saves, replaces and deletes the signature on the account.
   */
  mode?: 'capture' | 'manage';
  onChange?: (value: SignatureCaptureValue | null) => void;
  label?: string;
  disabled?: boolean;
  /** Offer "Upload image" beside drawing. Default true. */
  allowUpload?: boolean;
  /** Offer "Delete permanently" when a signature is saved. Default true in manage mode, false in capture mode. */
  allowDelete?: boolean;
  /** Capture mode: starting value of "Save to my account for next time". Default true. */
  defaultSaveToProfile?: boolean;
  /** Pad height in CSS pixels. */
  padHeight?: number;
  /** Called after a save or delete succeeds, e.g. to show the host's toast. */
  onSaved?: () => void;
  onDeleted?: () => void;
  /** Called with a short message when a call fails. The field also shows it inline. */
  onError?: (message: string) => void;
  className?: string;
}

type Source = 'draw' | 'upload';

/**
 * The signed-in user's saved signature. Shows it when there is one, with Replace (draw or
 * upload) and Delete permanently; shows the pad when there is none. Data comes from auth-api,
 * so the same signature appears in every Codevertex app.
 */
export function SavedSignatureField({
  authApiBase,
  getAccessToken,
  userKey,
  mode = 'capture',
  onChange,
  label = 'Signature',
  disabled = false,
  allowUpload = true,
  allowDelete,
  defaultSaveToProfile = true,
  padHeight = 180,
  onSaved,
  onDeleted,
  onError,
  className,
}: SavedSignatureFieldProps) {
  const sig = useMySignature({ authApiBase, getAccessToken, userKey });
  const canDelete = allowDelete ?? mode === 'manage';

  const [editing, setEditing] = useState(false);
  const [source, setSource] = useState<Source>('draw');
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [saveToProfile, setSaveToProfile] = useState(defaultSaveToProfile);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const padRef = useRef<SignaturePadHandle>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const hasSaved = sig.exists;
  // With nothing saved the pad is the only thing to show.
  const showEditor = !hasSaved || editing;

  // Leave edit mode when a saved signature turns up (another tab, or our own save).
  useEffect(() => {
    if (!sig.isReady) return;
    if (!hasSaved) setEditing(false);
  }, [sig.isReady, hasSaved]);

  useEffect(() => {
    if (mode !== 'capture') return;
    if (!sig.isReady && dataUrl) {
      onChangeRef.current?.({ useSaved: false, dataUrl, saveToProfile });
    } else if (!sig.isReady) {
      onChangeRef.current?.(null);
    } else if (hasSaved && !editing) {
      onChangeRef.current?.({ useSaved: true, saveToProfile: false });
    } else if (dataUrl) {
      onChangeRef.current?.({ useSaved: false, dataUrl, saveToProfile });
    } else {
      onChangeRef.current?.(null);
    }
  }, [mode, sig.isReady, hasSaved, editing, dataUrl, saveToProfile]);

  const fail = useCallback(
    (text: string) => {
      setMessage({ kind: 'error', text });
      onError?.(text);
    },
    [onError],
  );

  const resetEditor = () => {
    setDataUrl(null);
    setSource('draw');
    padRef.current?.clear();
    if (fileRef.current) fileRef.current.value = '';
  };

  const pickSource = (next: Source) => {
    if (next === source) return;
    setSource(next);
    setDataUrl(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMessage(null);
    try {
      setDataUrl(await imageFileToPngDataUrl(file));
    } catch (err) {
      setDataUrl(null);
      fail(err instanceof Error ? err.message : 'The image could not be read');
    }
  };

  const handleSave = async () => {
    const value = source === 'draw' ? (padRef.current?.toDataURL() ?? dataUrl) : dataUrl;
    if (!value) {
      fail(source === 'draw' ? 'Draw your signature first' : 'Pick an image first');
      return;
    }
    setMessage(null);
    try {
      await sig.save(value);
      resetEditor();
      setEditing(false);
      setMessage({ kind: 'ok', text: 'Signature saved' });
      onSaved?.();
    } catch {
      fail('Could not save the signature. Try again.');
    }
  };

  const handleDelete = async () => {
    setMessage(null);
    try {
      await sig.remove();
      setConfirmDelete(false);
      resetEditor();
      setEditing(false);
      setMessage({ kind: 'ok', text: 'Signature deleted' });
      onDeleted?.();
    } catch {
      setConfirmDelete(false);
      fail('Could not delete the signature. Try again.');
    }
  };

  if (sig.isLoading) {
    return (
      <div className={className ?? 'flex items-center gap-2 text-sm text-muted-foreground'}>
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        Loading your signature...
      </div>
    );
  }

  const tabClass = (active: boolean) =>
    `rounded-md px-3 py-1 text-xs font-medium transition-colors ${
      active ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground'
    }`;

  return (
    <div className={className ?? 'space-y-3'}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium">{label}</span>
        {hasSaved && sig.updatedAt && !showEditor && (
          <span className="text-xs text-muted-foreground">
            Saved {new Date(sig.updatedAt).toLocaleDateString()}
          </span>
        )}
      </div>

      {sig.error && !sig.isReady && (
        <div className="flex items-center gap-2 text-sm text-red-600">
          Could not load your saved signature.
          <button type="button" className={btn.ghost} onClick={sig.refetch}>
            Retry
          </button>
        </div>
      )}

      {hasSaved && !showEditor && (
        <div className="space-y-2">
          <div className="flex h-32 items-center justify-center rounded-md border border-border bg-white p-2">
            {sig.isImageLoading ? (
              <Loader2 className="h-5 w-5 animate-spin text-gray-400" aria-hidden />
            ) : sig.imageUrl ? (
              <img
                src={sig.imageUrl}
                alt={`${label} on file`}
                className="max-h-28 max-w-full object-contain"
              />
            ) : (
              <span className="text-xs text-gray-400">The signature image is not available right now</span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {mode === 'capture' && (
              <span className="mr-auto inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                Using your saved signature
              </span>
            )}
            <button
              type="button"
              className={btn.outline}
              onClick={() => {
                setMessage(null);
                setEditing(true);
              }}
              disabled={disabled}
            >
              <PenLine className="h-3.5 w-3.5" aria-hidden />
              Replace
            </button>
            {canDelete && (
              <button
                type="button"
                className={btn.dangerOutline}
                onClick={() => setConfirmDelete(true)}
                disabled={disabled || sig.isRemoving}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden />
                Delete permanently
              </button>
            )}
          </div>
        </div>
      )}

      {/* A failed lookup still lets the user sign, so an approval is never blocked by it. */}
      {showEditor && (sig.isReady || !!sig.error) && (
        <div className="space-y-2">
          {allowUpload && (
            <div className="inline-flex rounded-lg bg-muted p-0.5" role="tablist" aria-label="How to add your signature">
              <button
                type="button"
                role="tab"
                aria-selected={source === 'draw'}
                className={tabClass(source === 'draw')}
                onClick={() => pickSource('draw')}
                disabled={disabled}
              >
                Draw
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={source === 'upload'}
                className={tabClass(source === 'upload')}
                onClick={() => pickSource('upload')}
                disabled={disabled}
              >
                Upload image
              </button>
            </div>
          )}

          {source === 'draw' ? (
            <SignaturePad
              ref={padRef}
              label={label}
              disabled={disabled}
              height={padHeight}
              onChange={setDataUrl}
            />
          ) : (
            <div className="space-y-2">
              <div className="flex h-32 items-center justify-center rounded-md border border-dashed border-gray-300 bg-white p-2">
                {dataUrl ? (
                  <img src={dataUrl} alt="Chosen signature" className="max-h-28 max-w-full object-contain" />
                ) : (
                  <span className="text-xs text-gray-400">A PNG with a clear background works best</span>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept={SIGNATURE_UPLOAD_ACCEPT}
                className="hidden"
                onChange={handleFile}
                disabled={disabled}
              />
              <button
                type="button"
                className={btn.outline}
                onClick={() => fileRef.current?.click()}
                disabled={disabled}
              >
                <Upload className="h-3.5 w-3.5" aria-hidden />
                {dataUrl ? 'Pick another image' : 'Pick a PNG or JPG'}
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            {mode === 'capture' && (
              <label className="mr-auto flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-input"
                  checked={saveToProfile}
                  onChange={(e) => setSaveToProfile(e.target.checked)}
                  disabled={disabled}
                />
                {hasSaved ? 'Replace my saved signature with this one' : 'Save to my account for next time'}
              </label>
            )}
            {hasSaved && (
              <button
                type="button"
                className={btn.ghost}
                onClick={() => {
                  resetEditor();
                  setEditing(false);
                }}
                disabled={disabled || sig.isSaving}
              >
                <X className="h-3.5 w-3.5" aria-hidden />
                {mode === 'capture' ? 'Use saved' : 'Cancel'}
              </button>
            )}
            {mode === 'manage' && (
              <button
                type="button"
                className={btn.primary}
                onClick={handleSave}
                disabled={disabled || !dataUrl || sig.isSaving}
              >
                {sig.isSaving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                ) : (
                  <Save className="h-3.5 w-3.5" aria-hidden />
                )}
                Save signature
              </button>
            )}
          </div>
        </div>
      )}

      {message && (
        <p
          role={message.kind === 'error' ? 'alert' : 'status'}
          className={`text-xs ${message.kind === 'error' ? 'text-red-600' : 'text-emerald-700 dark:text-emerald-400'}`}
        >
          {message.text}
        </p>
      )}

      <SignatureDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        role="alertdialog"
        busy={sig.isRemoving}
        title="Delete your saved signature?"
        description="This removes it from your account for good, in every Codevertex app. Documents you already signed keep their copy. You will be asked to sign again next time."
        footer={
          <>
            <button
              type="button"
              className={btn.outline}
              onClick={() => setConfirmDelete(false)}
              disabled={sig.isRemoving}
            >
              Cancel
            </button>
            <button type="button" className={btn.danger} onClick={handleDelete} disabled={sig.isRemoving}>
              {sig.isRemoving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />}
              Delete permanently
            </button>
          </>
        }
      />
    </div>
  );
}
