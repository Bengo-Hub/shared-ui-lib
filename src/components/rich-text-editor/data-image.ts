import Image from '@tiptap/extension-image';

/**
 * Tiptap's Image node with extra pass-through `data-*` attributes. Hosts that
 * upload images somewhere other than a public URL need to carry their own ids
 * on the <img> (mail-ui keeps data-cid and data-blob-id so a sent message can
 * reference the image as a MIME part). Each name in `names` is parsed from and
 * rendered back to the same attribute.
 */
export function createDataImage(names: string[]) {
  return Image.extend({
    addAttributes() {
      const base = this.parent?.() ?? {};
      const extra = Object.fromEntries(
        names.map((name) => [
          name,
          {
            default: null,
            parseHTML: (el: HTMLElement) => el.getAttribute(name),
            renderHTML: (attrs: Record<string, unknown>) => (attrs[name] ? { [name]: attrs[name] } : {}),
          },
        ]),
      );
      return { ...base, ...extra };
    },
  });
}

/** What an `onUploadImage` callback returns: where the image is shown from,
 * and any extra attributes (keys must be listed in `imageDataAttributes`). */
export interface UploadedEditorImage {
  src: string;
  alt?: string;
  attrs?: Record<string, string>;
}
