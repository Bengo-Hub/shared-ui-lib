'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { PenLine } from 'lucide-react';
import { SavedSignatureField } from './saved-signature-field';
import { SignatureDialog, signatureButtonClasses as btn } from './signature-dialog';
import { useMySignature } from './use-my-signature';
import type { SignatureApiConfig } from './signature-api';

export const SIGNATURE_PROMPT_DISMISS_KEY = 'codevertex:signature-request-dismissed';

export interface SignatureRequestPromptProps extends SignatureApiConfig {
  /**
   * Ask only when this is true. Pass the app's own rule, e.g. the user holds an approve
   * permission and is signed in. Default false, so mounting it alone never asks anyone.
   */
  enabled?: boolean;
  title?: ReactNode;
  description?: ReactNode;
  /** sessionStorage key for "Not now". The userKey is appended when set. */
  dismissKey?: string;
  /** Called once the signature is saved. */
  onSaved?: () => void;
}

function readDismissed(key: string): boolean {
  try {
    return sessionStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

/**
 * Asks a signed-in user once for their signature when their account has none. "Not now"
 * hides it until the next session (sessionStorage); once saved it never asks again. The
 * signature is replaced or deleted later from the profile card.
 */
export function SignatureRequestPrompt({
  authApiBase,
  getAccessToken,
  userKey,
  enabled = false,
  title = 'Add your signature',
  description = 'Sign once and it goes on the approvals and documents you issue in every Codevertex app. You can replace or delete it on your profile at any time.',
  dismissKey = SIGNATURE_PROMPT_DISMISS_KEY,
  onSaved,
}: SignatureRequestPromptProps) {
  const key = userKey ? `${dismissKey}:${userKey}` : dismissKey;
  // Start dismissed so nothing flashes before sessionStorage is read on the client.
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    setDismissed(readDismissed(key));
  }, [key]);

  const sig = useMySignature({
    authApiBase,
    getAccessToken,
    userKey,
    enabled: enabled && !dismissed,
    withImage: false,
  });

  const open = enabled && !dismissed && sig.isReady && !sig.exists;

  const dismiss = () => {
    try {
      sessionStorage.setItem(key, '1');
    } catch {
      // Storage blocked: hide it for this page view only.
    }
    setDismissed(true);
  };

  return (
    <SignatureDialog
      open={open}
      onClose={dismiss}
      className="relative z-50 mx-4 w-full max-w-lg space-y-4 rounded-xl border border-border bg-card p-6 text-card-foreground shadow-lg"
      title={
        <>
          <PenLine className="h-5 w-5 text-primary" aria-hidden />
          {title}
        </>
      }
      description={description}
      footer={
        <button type="button" className={btn.ghost} onClick={dismiss}>
          Not now
        </button>
      }
    >
      <SavedSignatureField
        authApiBase={authApiBase}
        getAccessToken={getAccessToken}
        userKey={userKey}
        mode="manage"
        label="Your signature"
        onSaved={onSaved}
      />
    </SignatureDialog>
  );
}
