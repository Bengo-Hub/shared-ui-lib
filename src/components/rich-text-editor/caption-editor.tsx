'use client';

import { Placeholder } from '@tiptap/extensions';
import { EditorContent, useEditor, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { List, ListOrdered, Redo2, Undo2, type LucideIcon } from 'lucide-react';
import { useEffect, useRef } from 'react';

import { captionFromHtml, captionFromMarkdown, captionToDoc, docToCaption, type CaptionNode } from './caption-text';

export interface CaptionEditorProps {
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

function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

function Tool({ icon: Icon, label, active, disabled, onClick }: { icon: LucideIcon; label: string; active?: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      title={label}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cx(
        'inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:opacity-40',
        active && 'bg-primary/10 text-primary',
      )}
    >
      <Icon className="size-4" aria-hidden />
    </button>
  );
}

function Tools({ editor, disabled }: { editor: Editor; disabled?: boolean }) {
  const chain = () => editor.chain().focus();
  return (
    <div role="toolbar" aria-label="Formatting" className="flex flex-wrap items-center gap-0.5 border-b border-border bg-muted/30 p-1.5">
      <Tool icon={List} label="Bullet list" disabled={disabled} active={editor.isActive('bulletList')} onClick={() => chain().toggleBulletList().run()} />
      <Tool icon={ListOrdered} label="Numbered list" disabled={disabled} active={editor.isActive('orderedList')} onClick={() => chain().toggleOrderedList().run()} />
      <span className="mx-1 h-5 w-px bg-border" aria-hidden />
      <Tool icon={Undo2} label="Undo" disabled={disabled || !editor.can().undo()} onClick={() => chain().undo().run()} />
      <Tool icon={Redo2} label="Redo" disabled={disabled || !editor.can().redo()} onClick={() => chain().redo().run()} />
    </div>
  );
}

/**
 * CaptionEditor: the RichTextEditor's sibling for captions and ad texts. What stands in it is what
 * Facebook, Instagram and TikTok show: line breaks, empty lines, lists and emojis. Text pasted from a
 * page or an assistant keeps those and loses what the platforms do not show (caption-text.ts).
 * `value` and `onChange` carry plain text, never HTML.
 */
export function CaptionEditor({ value, onChange, maxLength, placeholder, disabled, className, id, ariaLabelledBy, ariaLabel, ariaDescribedBy, minHeight = '140px' }: CaptionEditorProps) {
  // Tiptap builds its handlers once; the callback and the last text are read through refs.
  const changeRef = useRef(onChange);
  changeRef.current = onChange;
  const sentRef = useRef(value);

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true, // the buttons show where the caret stands
    editable: !disabled,
    extensions: [
      // trailingNode would put an empty line after a caption that ends with a list.
      StarterKit.configure({ blockquote: false, bold: false, code: false, codeBlock: false, heading: false, horizontalRule: false, italic: false, link: false, strike: false, trailingNode: false, underline: false }),
      ...(placeholder ? [Placeholder.configure({ placeholder })] : []),
    ],
    content: captionToDoc(value),
    editorProps: {
      // Copied text has the lines and bullets the editor shows, not an empty line after each one.
      clipboardTextSerializer: (slice) => docToCaption({ content: slice.content.toJSON() ?? [] }),
      handlePaste: (_view, event) => {
        const data = event.clipboardData;
        const html = data?.getData('text/html');
        // An editor of this kind (data-pm-slice) has one paragraph for a line; its plain text says it right.
        const text = html && !html.includes('data-pm-slice') ? captionFromHtml(new DOMParser().parseFromString(html, 'text/html').body) : captionFromMarkdown(data?.getData('text/plain') ?? '');
        if (!text) return false;
        event.preventDefault();
        const nodes = captionToDoc(text).content ?? [];
        // One line goes into the line the caret stands in.
        const single = nodes.length === 1 && nodes[0]!.type === 'paragraph';
        editorRef.current?.commands.insertContent(single ? { type: 'text', text } : nodes);
        return true;
      },
      attributes: {
        class: cx(
          'w-full px-3 py-2 text-sm text-foreground focus:outline-none [&_li_p]:m-0 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:min-h-5 [&_ul]:list-disc [&_ul]:pl-5',
          '[&_p.is-editor-empty:first-child]:before:pointer-events-none [&_p.is-editor-empty:first-child]:before:float-left [&_p.is-editor-empty:first-child]:before:h-0 [&_p.is-editor-empty:first-child]:before:text-muted-foreground [&_p.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]',
          disabled && 'cursor-not-allowed opacity-60',
        ),
        style: `min-height: ${minHeight}`,
        role: 'textbox',
        'aria-multiline': 'true',
        ...(ariaLabel ? { 'aria-label': ariaLabel } : {}),
        ...(ariaLabelledBy ? { 'aria-labelledby': ariaLabelledBy } : {}),
        ...(ariaDescribedBy ? { 'aria-describedby': ariaDescribedBy } : {}),
        ...(disabled ? { 'aria-disabled': 'true' } : {}),
      },
    },
    onUpdate: ({ editor: ed }) => {
      sentRef.current = docToCaption(ed.getJSON() as CaptionNode);
      changeRef.current(sentRef.current);
    },
  });
  const editorRef = useRef(editor);
  editorRef.current = editor;

  // A text from outside (a suggestion taken over, another post opened) replaces what stands there.
  useEffect(() => {
    if (!editor || value === sentRef.current) return;
    sentRef.current = value;
    editor.commands.setContent(captionToDoc(value), { emitUpdate: false });
  }, [value, editor]);

  useEffect(() => {
    editor?.setEditable(!disabled, false);
  }, [disabled, editor]);

  const over = maxLength !== undefined && value.length > maxLength;
  return (
    <div
      id={id}
      className={cx(
        'overflow-hidden rounded-lg border bg-background shadow-sm focus-within:ring-1',
        over ? 'border-destructive focus-within:ring-destructive' : 'border-input focus-within:ring-ring',
        className,
      )}
    >
      {editor ? (
        <>
          <Tools editor={editor} disabled={disabled} />
          <EditorContent editor={editor} className="max-h-80 overflow-y-auto" />
        </>
      ) : (
        <div className="h-44 animate-pulse bg-muted/40" />
      )}
      {maxLength !== undefined && (
        <p aria-live={over ? 'polite' : 'off'} className={cx('border-t border-border px-3 py-1 text-right text-xs', over ? 'font-medium text-destructive' : 'text-muted-foreground')}>
          {over ? `${value.length - maxLength} too many of ${maxLength} characters` : `${value.length} of ${maxLength} characters`}
        </p>
      )}
    </div>
  );
}
