/**
 * Calls to auth-api for the signed-in user's saved signature. auth-api owns every user's
 * signature (one per user, private object storage), so every app reads and writes it here.
 *
 * The host passes its own resolved auth-api base URL and a token getter, the same way the
 * tenant and session helpers in this library take them. Nothing here reads env vars.
 */

/** Paths under the auth-api base. Kept in one place so a route change is a one-line edit. */
export const SIGNATURE_API_PATHS = {
  /** GET meta, PUT `{ signature_data_url }`, DELETE. */
  me: '/api/v1/auth/me/signature',
  /** GET the PNG (private, ETag = version). */
  meImage: '/api/v1/auth/me/signature/image',
} as const;

/** What the host gives every signature component and hook. */
export interface SignatureApiConfig {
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

export interface SignatureMeta {
  exists: boolean;
  /** Changes on every replacement; cache keys use it. Empty or absent when none is saved. */
  version?: string;
  updated_at?: string;
}

export class SignatureApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'SignatureApiError';
    this.status = status;
  }
}

function joinUrl(base: string, path: string): string {
  return `${base.replace(/\/+$/, '')}${path}`;
}

async function request(
  config: SignatureApiConfig,
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const token = await config.getAccessToken();
  if (!token) throw new SignatureApiError(401, 'Not signed in');
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  const res = await fetch(joinUrl(config.authApiBase, path), { ...init, headers });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = (await res.clone().json()) as { error?: string; message?: string };
      message = body.message || body.error || message;
    } catch {
      // Not JSON; keep the status message.
    }
    throw new SignatureApiError(res.status, message);
  }
  return res;
}

export async function fetchMySignatureMeta(config: SignatureApiConfig): Promise<SignatureMeta> {
  const res = await request(config, SIGNATURE_API_PATHS.me, {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });
  const body = (await res.json()) as Partial<SignatureMeta> & { data?: Partial<SignatureMeta> };
  // Accept the bare object or a `{ data: {...} }` envelope.
  const meta = body.data ?? body;
  return {
    exists: !!meta.exists,
    version: meta.version || undefined,
    updated_at: meta.updated_at || undefined,
  };
}

/** The saved PNG as a Blob. `version` only busts the browser cache between replacements. */
export async function fetchMySignatureImage(
  config: SignatureApiConfig,
  version?: string,
): Promise<Blob> {
  const path = version
    ? `${SIGNATURE_API_PATHS.meImage}?v=${encodeURIComponent(version)}`
    : SIGNATURE_API_PATHS.meImage;
  const res = await request(config, path, { headers: { Accept: 'image/png' } });
  return res.blob();
}

export async function saveMySignature(
  config: SignatureApiConfig,
  signatureDataUrl: string,
): Promise<void> {
  await request(config, SIGNATURE_API_PATHS.me, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ signature_data_url: signatureDataUrl }),
  });
}

export async function deleteMySignature(config: SignatureApiConfig): Promise<void> {
  await request(config, SIGNATURE_API_PATHS.me, { method: 'DELETE' });
}
