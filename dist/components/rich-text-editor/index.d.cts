export { M as MENTION_LIMIT, d as MentionOption, R as RichText, a as RichTextEditor, b as RichTextEditorApi, c as RichTextEditorProps, U as UploadedEditorImage, e as createDataImage, f as filterMentions } from '../../rich-text-editor-CZO7Xc5C.cjs';
import * as react_jsx_runtime from 'react/jsx-runtime';
import { Editor } from '@tiptap/react';
import '@tiptap/core';
import '@tiptap/extension-image';

interface CaptionEditorProps {
    /** The caption as plain text, exactly as the platform gets it. */
    value: string;
    onChange: (text: string) => void;
    /**
     * The platform's limit. The editor shows how much is used and marks a longer text, and never cuts
     * it: the host keeps its button off while `value.length` is above it.
     */
    maxLength?: number;
    placeholder?: string;
    disabled?: boolean;
    className?: string;
    id?: string;
    /** id of the visible label that names the field, or `ariaLabel` without one. */
    ariaLabelledBy?: string;
    ariaLabel?: string;
    ariaDescribedBy?: string;
    /** Minimum height of the text area, as a CSS length. Defaults to 140px. */
    minHeight?: string;
}
/**
 * CaptionEditor: the RichTextEditor's sibling for captions and ad texts. What stands in it is what
 * Facebook, Instagram and TikTok show: line breaks, empty lines, lists and emojis. Text pasted from a
 * page or an assistant keeps those and loses what the platforms do not show (caption-text.ts).
 * `value` and `onChange` carry plain text, never HTML.
 */
declare function CaptionEditor({ value, onChange, maxLength, placeholder, disabled, className, id, ariaLabelledBy, ariaLabel, ariaDescribedBy, minHeight }: CaptionEditorProps): react_jsx_runtime.JSX.Element;

/**
 * Captions and ad texts are plain text: Facebook, Instagram and TikTok show line breaks, emojis and
 * characters, and nothing else. These functions turn what people paste (a formatted answer of an
 * assistant, a Word page, markdown) and what the CaptionEditor holds into that text and back.
 *
 * Bold is dropped on purpose. The only way to show it there is to swap letters for look-alike
 * Unicode signs, and Meta's Advertising Standards (Circumventing Systems, read 2027-01-01) forbid
 * such signs in an ad text when they hide words. Screen readers and search cannot read them either.
 */
/** The parts of a DOM node the conversion reads, so it runs without a browser too. */
interface TextSource {
    nodeType: number;
    nodeName: string;
    nodeValue: string | null;
    childNodes: ArrayLike<TextSource>;
    getAttribute?: (name: string) => string | null;
}
/** The text of a formatted page or selection as a caption. */
declare function captionFromHtml(root: TextSource): string;
/** Markdown signs a copied answer leaves in plain text, written the way a caption shows them. */
declare function captionFromMarkdown(text: string): string;

/** Text sizes in Gmail's order. "Normal" clears the size. */
declare const EMAIL_FONT_SIZES: {
    label: string;
    value: string | null;
}[];
/** Text and highlight colours: readable on white, close to what mail clients offer. */
declare const EMAIL_COLORS: string[];
interface EmailToolbarProps {
    editor: Editor;
    /** Menus open upward when the toolbar sits under the text, as in Gmail. */
    position: 'top' | 'bottom';
    onPickImage?: () => void;
}
/** Gmail-style formatting bar: undo/redo, size, bold/italic/underline,
 * colour and highlight, alignment, lists, quote, strike, link, image and
 * remove formatting. */
declare function EmailToolbar({ editor, position, onPickImage }: EmailToolbarProps): react_jsx_runtime.JSX.Element;

export { CaptionEditor, type CaptionEditorProps, EMAIL_COLORS, EMAIL_FONT_SIZES, EmailToolbar, type EmailToolbarProps, captionFromHtml, captionFromMarkdown };
