import { a as SignatureApiConfig, c as SignatureMeta } from '../../signature-image-BMVukKxN.cjs';
export { S as SIGNATURE_API_PATHS, k as SIGNATURE_MAX_SIDE, l as SIGNATURE_MAX_UPLOAD_BYTES, m as SIGNATURE_UPLOAD_ACCEPT, b as SignatureApiError, d as SignaturePad, e as SignaturePadHandle, f as SignaturePadProps, g as deleteMySignature, h as fetchMySignatureImage, i as fetchMySignatureMeta, j as imageFileToPngDataUrl, s as saveMySignature } from '../../signature-image-BMVukKxN.cjs';
import * as react_jsx_runtime from 'react/jsx-runtime';
import { ReactNode } from 'react';

interface UseMySignatureOptions extends SignatureApiConfig {
    /** Set false to skip every call, e.g. before sign-in or for users who never sign. */
    enabled?: boolean;
    /** Also fetch the PNG for display. Default true; approval flows that only need `exists` can skip it. */
    withImage?: boolean;
}
interface UseMySignatureResult {
    meta: SignatureMeta | undefined;
    exists: boolean;
    version: string | undefined;
    updatedAt: string | undefined;
    /** Object URL of the saved PNG for an <img>. Revoked when it changes or on unmount. */
    imageUrl: string | null;
    isLoading: boolean;
    isImageLoading: boolean;
    /** True once the meta call has answered, so "no signature" is known, not assumed. */
    isReady: boolean;
    error: Error | null;
    save: (signatureDataUrl: string) => Promise<void>;
    remove: () => Promise<void>;
    isSaving: boolean;
    isRemoving: boolean;
    refetch: () => void;
}
/** Root of every signature cache key; invalidate it to drop all cached signature state. */
declare const MY_SIGNATURE_QUERY_KEY: readonly ["codevertex", "my-signature"];
/**
 * The signed-in user's saved signature from auth-api: whether one exists, its version, the
 * image for display, and save/remove. Every component that uses it with the same base URL
 * and user shares one cache, so the prompt, the profile card and an approval dialog stay in step.
 */
declare function useMySignature({ authApiBase, getAccessToken, userKey, enabled, withImage, }: UseMySignatureOptions): UseMySignatureResult;

/** What capture mode hands the parent form. */
interface SignatureCaptureValue {
    /** True when the user keeps the signature already saved on their account. */
    useSaved: boolean;
    /** A new signature (trimmed PNG data URL) when the user drew or uploaded one. */
    dataUrl?: string;
    /** The user wants the new signature saved to their account for next time. */
    saveToProfile: boolean;
}
/** True when the value is enough to sign with. */
declare function isSignatureCaptureReady(value: SignatureCaptureValue | null | undefined): boolean;
interface SavedSignatureFieldProps extends SignatureApiConfig {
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
/**
 * The signed-in user's saved signature. Shows it when there is one, with Replace (draw or
 * upload) and Delete permanently; shows the pad when there is none. Data comes from auth-api,
 * so the same signature appears in every Codevertex app.
 */
declare function SavedSignatureField({ authApiBase, getAccessToken, userKey, mode, onChange, label, disabled, allowUpload, allowDelete, defaultSaveToProfile, padHeight, onSaved, onDeleted, onError, className, }: SavedSignatureFieldProps): react_jsx_runtime.JSX.Element;

declare const SIGNATURE_PROMPT_DISMISS_KEY = "codevertex:signature-request-dismissed";
interface SignatureRequestPromptProps extends SignatureApiConfig {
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
/**
 * Asks a signed-in user once for their signature when their account has none. "Not now"
 * hides it until the next session (sessionStorage); once saved it never asks again. The
 * signature is replaced or deleted later from the profile card.
 */
declare function SignatureRequestPrompt({ authApiBase, getAccessToken, userKey, enabled, title, description, dismissKey, onSaved, }: SignatureRequestPromptProps): react_jsx_runtime.JSX.Element;

export { MY_SIGNATURE_QUERY_KEY, SIGNATURE_PROMPT_DISMISS_KEY, SavedSignatureField, type SavedSignatureFieldProps, SignatureApiConfig, type SignatureCaptureValue, SignatureMeta, SignatureRequestPrompt, type SignatureRequestPromptProps, type UseMySignatureOptions, type UseMySignatureResult, isSignatureCaptureReady, useMySignature };
