import * as react from 'react';

interface SignaturePadHandle {
    clear: () => void;
    undo: () => void;
    isEmpty: () => boolean;
    /** Trimmed transparent PNG data URL of the strokes, or null when nothing is drawn. */
    toDataURL: () => string | null;
}
interface SignaturePadProps {
    /** Accessible name for the drawing area. */
    label?: string;
    disabled?: boolean;
    /** Drawing area height in CSS pixels. The width follows the container. */
    height?: number;
    /** Ink colour. Dark ink prints well on white paper. */
    penColor?: string;
    /** Show the Undo and Clear buttons under the pad. Default true. */
    showControls?: boolean;
    /** Hint shown on the empty pad. */
    placeholder?: string;
    className?: string;
    /** Called after every stroke, undo and clear with the trimmed PNG (null when empty). */
    onChange?: (dataUrl: string | null) => void;
}
/**
 * A signature drawing area built on pointer events, so mouse, finger and stylus all work.
 * Strokes are kept as points, so resizing the window redraws them sharply and Undo removes
 * the last stroke. Export crops the empty margin and keeps the background transparent.
 */
declare const SignaturePad: react.ForwardRefExoticComponent<SignaturePadProps & react.RefAttributes<SignaturePadHandle>>;

/**
 * Calls to auth-api for the signed-in user's saved signature. auth-api owns every user's
 * signature (one per user, private object storage), so every app reads and writes it here.
 *
 * The host passes its own resolved auth-api base URL and a token getter, the same way the
 * tenant and session helpers in this library take them. Nothing here reads env vars.
 */
/** Paths under the auth-api base. Kept in one place so a route change is a one-line edit. */
declare const SIGNATURE_API_PATHS: {
    /** GET meta, PUT `{ signature_data_url }`, DELETE. */
    readonly me: "/api/v1/auth/me/signature";
    /** GET the PNG (private, ETag = version). */
    readonly meImage: "/api/v1/auth/me/signature/image";
};
/** What the host gives every signature component and hook. */
interface SignatureApiConfig {
    /** The host app's resolved auth-api base URL, e.g. https://sso.codevertexafrica.com. */
    authApiBase: string;
    /**
     * Returns the signed-in user's access token. Works with a plain store read
     * (`() => useAuthStore.getState().accessToken`) or the cookie session
     * (`() => session.getAccessToken()`).
     */
    getAccessToken: () => string | null | undefined | Promise<string | null | undefined>;
    /**
     * Anything that identifies the signed-in user (user id or email). Used in cache keys and the
     * prompt's "Not now" key so a different user on the same browser never sees the last one's
     * signature. Optional, but set it when the app can switch users without a reload.
     */
    userKey?: string | null;
}
interface SignatureMeta {
    exists: boolean;
    /** Changes on every replacement; cache keys use it. Empty or absent when none is saved. */
    version?: string;
    updated_at?: string;
}
declare class SignatureApiError extends Error {
    readonly status: number;
    constructor(status: number, message: string);
}
declare function fetchMySignatureMeta(config: SignatureApiConfig): Promise<SignatureMeta>;
/** The saved PNG as a Blob. `version` only busts the browser cache between replacements. */
declare function fetchMySignatureImage(config: SignatureApiConfig, version?: string): Promise<Blob>;
declare function saveMySignature(config: SignatureApiConfig, signatureDataUrl: string): Promise<void>;
declare function deleteMySignature(config: SignatureApiConfig): Promise<void>;

/** Largest side of an uploaded signature. auth-api caps stored signatures at 1200 px too. */
declare const SIGNATURE_MAX_SIDE = 1200;
/** Largest file accepted from the picker, before conversion. */
declare const SIGNATURE_MAX_UPLOAD_BYTES: number;
declare const SIGNATURE_UPLOAD_ACCEPT = "image/png,image/jpeg";
/**
 * Turns a picked PNG or JPG into a PNG data URL no larger than SIGNATURE_MAX_SIDE, so every
 * save sends the same `data:image/png;base64,...` shape. A PNG keeps its transparency; a JPG
 * keeps its own background.
 */
declare function imageFileToPngDataUrl(file: File): Promise<string>;

export { SIGNATURE_API_PATHS as S, type SignatureApiConfig as a, SignatureApiError as b, type SignatureMeta as c, SignaturePad as d, type SignaturePadHandle as e, type SignaturePadProps as f, deleteMySignature as g, fetchMySignatureImage as h, fetchMySignatureMeta as i, imageFileToPngDataUrl as j, SIGNATURE_MAX_SIDE as k, SIGNATURE_MAX_UPLOAD_BYTES as l, SIGNATURE_UPLOAD_ACCEPT as m, saveMySignature as s };
