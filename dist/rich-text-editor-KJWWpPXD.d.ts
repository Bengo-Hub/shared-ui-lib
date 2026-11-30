import * as react_jsx_runtime from 'react/jsx-runtime';
import * as _tiptap_core from '@tiptap/core';
import * as _tiptap_extension_image from '@tiptap/extension-image';

/**
 * Tiptap's Image node with extra pass-through `data-*` attributes. Hosts that
 * upload images somewhere other than a public URL need to carry their own ids
 * on the <img> (mail-ui keeps data-cid and data-blob-id so a sent message can
 * reference the image as a MIME part). Each name in `names` is parsed from and
 * rendered back to the same attribute.
 */
declare function createDataImage(names: string[]): _tiptap_core.Node<_tiptap_extension_image.ImageOptions, any>;
/** What an `onUploadImage` callback returns: where the image is shown from,
 * and any extra attributes (keys must be listed in `imageDataAttributes`). */
interface UploadedEditorImage {
    src: string;
    alt?: string;
    attrs?: Record<string, string>;
}

/** A person (or anything) the editor can mention with @. */
interface MentionOption {
    /** Stored in the mention node as data-id (for people: the auth user id). */
    id: string;
    /** Shown in the list and in the text as @label (stored as data-label). */
    label: string;
    /** Second line in the list, e.g. an email or a role. Also searched. */
    description?: string;
}
/** Most options the suggestion list shows at once. */
declare const MENTION_LIMIT = 8;
/**
 * Options matching what was typed after @: labels where a word starts with the query come first,
 * then labels or descriptions that contain it. Case does not matter; an empty query lists the
 * first options. At most `limit` are returned.
 */
declare function filterMentions(options: readonly MentionOption[], query: string, limit?: number): MentionOption[];

/**
 * RichTextEditor — the platform's canonical Tiptap-based rich text editor.
 * Ported from erp-ui's local `rich-text-editor.tsx` so erp-ui, treasury-ui
 * (equity document templates), and future consumers share one implementation.
 *
 * Like the rest of shared-ui-lib, this ships raw Tailwind classNames using the
 * platform's semantic tokens (border-input, bg-background, text-foreground,
 * text-muted-foreground, bg-accent, text-primary, border-border, bg-muted…)
 * that the HOST app's Tailwind build resolves — the lib has no CSS pipeline of
 * its own, so consumers must include the lib's dist in their content globs.
 */
interface RichTextEditorProps {
    value: string;
    onChange: (html: string) => void;
    placeholder?: string;
    disabled?: boolean;
    className?: string;
    id?: string;
    /** Accessible name of the editable area (set it when no visible label points at it). */
    ariaLabel?: string;
    /** id of a visible label element that names the editable area. */
    ariaLabelledBy?: string;
    /** id of help or error text for the editable area. */
    ariaDescribedBy?: string;
    /**
     * People (or anything) the user can mention by typing @. Passing the prop at first render turns
     * mentions on; the list itself may change later (e.g. after it loads). A mention is stored as
     * `<span data-type="mention" data-id="{id}" data-label="{label}">@{label}</span>`, the one
     * mention format the services parse, so a host's sanitiser and read-only view must keep the
     * data-type, data-id and data-label attributes on span.
     */
    mentions?: MentionOption[];
    /**
     * "default" keeps the compact toolbar every form uses. "email" turns on what a mail composer
     * needs, Gmail style: text size, underline, colour, highlight, alignment, quote, remove
     * formatting and a real placeholder. Defaults to "default".
     */
    variant?: 'default' | 'email';
    /** Toolbar above (default) or below the text, as in Gmail's compose window. */
    toolbarPosition?: 'top' | 'bottom';
    /** Hide the toolbar (Gmail hides it behind a "Formatting options" button). Defaults to true. */
    showToolbar?: boolean;
    /**
     * Turns on images: paste, drop and an "Insert image" button upload through this callback and
     * insert the returned src. Without it images are not allowed in the document.
     */
    onUploadImage?: (file: File) => Promise<UploadedEditorImage>;
    /** Extra data-* attributes kept on inserted images (for example data-cid). */
    imageDataAttributes?: string[];
    /** Called on Ctrl+Enter / Cmd+Enter (for example "send"). */
    onSubmitShortcut?: () => void;
    /** Minimum height of the editable area, as a CSS length. Defaults to 140px. */
    minHeight?: string;
    /** Focus the editor when it mounts. */
    autoFocus?: boolean;
    /** Receives the imperative handle (see RichTextEditorApi). */
    apiRef?: {
        current: RichTextEditorApi | null;
    };
}
/** Imperative handle for host buttons that live outside the toolbar (for example a compose
 * footer's "Insert photo"). Set through the `apiRef` prop once the editor is ready. */
interface RichTextEditorApi {
    /** Opens the image file picker (only when `onUploadImage` is set). */
    pickImage: () => void;
    focus: () => void;
    /** Inserts HTML at the selection (for example a template or a signature). */
    insertHtml: (html: string) => void;
}
/**
 * TinyMCE-equivalent rich text editor built on Tiptap. Controlled by `value` (HTML).
 * Emits sanitized HTML via `onChange`. Light-theme, tenant-branding-aware (semantic tokens).
 */
declare function RichTextEditor({ value, onChange, placeholder, disabled, className, id, ariaLabel, ariaLabelledBy, ariaDescribedBy, mentions, variant, toolbarPosition, showToolbar, onUploadImage, imageDataAttributes, onSubmitShortcut, minHeight, autoFocus, apiRef, }: RichTextEditorProps): react_jsx_runtime.JSX.Element;
/** Field-friendly alias mirroring the Input/Textarea naming used elsewhere. */
declare const RichText: typeof RichTextEditor;

export { MENTION_LIMIT as M, RichText as R, type UploadedEditorImage as U, type MentionOption as a, RichTextEditor as b, type RichTextEditorApi as c, type RichTextEditorProps as d, createDataImage as e, filterMentions as f };
