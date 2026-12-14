# Signature (`@bengo-hub/shared-ui-lib/signature`)

Every user has one saved signature, kept by auth-api in private object storage. Each Codevertex app (ERP, Treasury, Inventory, Projects, TruLoad) reads and writes that same signature through these components, so a user signs once and it follows them everywhere. Apps keep no copy of their own.

The pad and the auth-api calls are also on the root barrel. The hook and the two components use `@tanstack/react-query`, so import them from the `/signature` subpath and mount them inside the app's `QueryClientProvider`.

## Setup

Every piece takes the same three props: the app's own auth-api base URL, a token getter and, optionally, a key for the signed-in user. It is the same mechanism as the tenant and session helpers: nothing reads env vars.

```tsx
import { SavedSignatureField } from '@bengo-hub/shared-ui-lib/signature';

const signatureApi = {
  authApiBase: process.env.NEXT_PUBLIC_AUTH_API_URL!,
  getAccessToken: () => useAuthStore.getState().accessToken, // or () => session.getAccessToken()
  userKey: user?.id,
};
```

Set `userKey` when the app can switch users without a reload. It scopes the cache and the prompt's "Not now" flag to the user.

## Profile page

```tsx
<SavedSignatureField {...signatureApi} mode="manage" onSaved={() => toast.success('Signature saved')} />
```

Shows the saved signature with Replace (draw or upload a PNG or JPG) and Delete permanently. Delete asks first in a confirm dialog and removes the signature from the account in every app.

## Approval dialogs

```tsx
const [signature, setSignature] = useState<SignatureCaptureValue | null>(null);
const { save } = useMySignature({ ...signatureApi, withImage: false });

<SavedSignatureField {...signatureApi} mode="capture" onChange={setSignature} />
<button disabled={!isSignatureCaptureReady(signature)} onClick={approve}>Approve</button>

async function approve() {
  if (signature?.dataUrl && signature.saveToProfile) await save(signature.dataUrl);
  await api.approve(id); // the service attaches the approver's saved signature through auth-api
}
```

Capture mode saves nothing itself. It reports `{ useSaved, dataUrl, saveToProfile }`: `useSaved` when the user keeps the saved one, `dataUrl` when they drew or uploaded a new one, and `saveToProfile` when they ticked "Save to my account for next time". If the lookup fails the pad still shows, so an approval is never blocked by it.

## Asking once

```tsx
<SignatureRequestPrompt {...signatureApi} enabled={isSignedIn && canApprove} />
```

Mount it once near the app root. It opens only when `enabled` is true and the account has no signature. "Not now" hides it until the next session (sessionStorage); once a signature is saved it never asks again. `enabled` defaults to false, so each app decides who is asked, e.g. only users with an approve permission.

## The pad on its own

```tsx
const pad = useRef<SignaturePadHandle>(null);
<SignaturePad ref={pad} height={160} onChange={(png) => setDrawn(png)} />
// pad.current.clear(), undo(), isEmpty(), toDataURL()
```

Mouse, finger and stylus all work through pointer events, with pen pressure when the stylus reports it. `toDataURL()` returns a transparent PNG cropped to the strokes, or null when the pad is empty.

## auth-api routes

The paths are in `SIGNATURE_API_PATHS`:

| Call | Route | Body or answer |
| --- | --- | --- |
| Meta | `GET /api/v1/auth/me/signature` | `{ exists, version?, updated_at? }` (a `{ data: ... }` envelope is accepted too) |
| Image | `GET /api/v1/auth/me/signature/image?v=<version>` | PNG, private. `v` only busts the browser cache |
| Save | `PUT /api/v1/auth/me/signature` | `{ "signature_data_url": "data:image/png;base64,..." }` |
| Delete | `DELETE /api/v1/auth/me/signature` | any 2xx |

All calls send `Authorization: Bearer <token>`. Every replacement gets a new `version`, and the image cache key includes it, so a new signature shows at once in every open component. A 4xx is not retried; other failures are retried twice with backoff.
