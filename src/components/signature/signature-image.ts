/** Largest side of an uploaded signature. auth-api caps stored signatures at 1200 px too. */
export const SIGNATURE_MAX_SIDE = 1200;
/** Largest file accepted from the picker, before conversion. */
export const SIGNATURE_MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const SIGNATURE_UPLOAD_ACCEPT = 'image/png,image/jpeg';

/**
 * Turns a picked PNG or JPG into a PNG data URL no larger than SIGNATURE_MAX_SIDE, so every
 * save sends the same `data:image/png;base64,...` shape. A PNG keeps its transparency; a JPG
 * keeps its own background.
 */
export async function imageFileToPngDataUrl(file: File): Promise<string> {
  if (!/^image\/(png|jpeg)$/.test(file.type)) {
    throw new Error('Pick a PNG or JPG image');
  }
  if (file.size > SIGNATURE_MAX_UPLOAD_BYTES) {
    throw new Error('The image is larger than 5 MB');
  }
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('The image could not be read'));
      el.src = url;
    });
    const scale = Math.min(1, SIGNATURE_MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('The image could not be read');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  } finally {
    URL.revokeObjectURL(url);
  }
}
