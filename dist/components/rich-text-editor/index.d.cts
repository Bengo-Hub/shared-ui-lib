export { M as MENTION_LIMIT, a as MentionOption, R as RichText, b as RichTextEditor, c as RichTextEditorApi, d as RichTextEditorProps, U as UploadedEditorImage, e as createDataImage, f as filterMentions } from '../../rich-text-editor-KJWWpPXD.cjs';
import * as react_jsx_runtime from 'react/jsx-runtime';
import { Editor } from '@tiptap/react';
import '@tiptap/core';
import '@tiptap/extension-image';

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

export { EMAIL_COLORS, EMAIL_FONT_SIZES, EmailToolbar, type EmailToolbarProps };
