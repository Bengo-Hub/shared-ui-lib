/**
 * `@bengo-hub/shared-ui-lib/signature`: the signed-in user's saved signature, kept by auth-api
 * and shared by every Codevertex app. Needs @tanstack/react-query and lucide-react in the host.
 */
export {
  SIGNATURE_API_PATHS,
  SignatureApiError,
  fetchMySignatureMeta,
  fetchMySignatureImage,
  saveMySignature,
  deleteMySignature,
  type SignatureApiConfig,
  type SignatureMeta,
} from './signature-api';
export { SignaturePad, type SignaturePadHandle, type SignaturePadProps } from './signature-pad';
export {
  useMySignature,
  MY_SIGNATURE_QUERY_KEY,
  type UseMySignatureOptions,
  type UseMySignatureResult,
} from './use-my-signature';
export {
  SavedSignatureField,
  isSignatureCaptureReady,
  type SavedSignatureFieldProps,
  type SignatureCaptureValue,
} from './saved-signature-field';
export {
  SignatureRequestPrompt,
  SIGNATURE_PROMPT_DISMISS_KEY,
  type SignatureRequestPromptProps,
} from './signature-request-prompt';
export {
  imageFileToPngDataUrl,
  SIGNATURE_MAX_SIDE,
  SIGNATURE_MAX_UPLOAD_BYTES,
  SIGNATURE_UPLOAD_ACCEPT,
} from './signature-image';
