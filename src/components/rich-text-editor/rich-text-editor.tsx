'use client';

import Highlight from '@tiptap/extension-highlight';
import Link from '@tiptap/extension-link';
import Mention from '@tiptap/extension-mention';
import TextAlign from '@tiptap/extension-text-align';
import { Color, FontSize, TextStyle } from '@tiptap/extension-text-style';
import { Placeholder } from '@tiptap/extensions';
import { EditorContent, useEditor, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import type { EditorView } from '@tiptap/pm/view';
import type { SuggestionKeyDownProps, SuggestionProps } from '@tiptap/suggestion';
import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  Link2,
  Link2Off,
  List,
  ListOrdered,
  Redo2,
  Strikethrough,
  Undo2,
  type LucideIcon,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { createDataImage, type UploadedEditorImage } from './data-image';
import { EmailToolbar } from './email-toolbar';
import { filterMentions, type MentionOption } from './mentions';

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
export interface RichTextEditorProps {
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
  apiRef?: { current: RichTextEditorApi | null };
}

/** Imperative handle for host buttons that live outside the toolbar (for example a compose
 * footer's "Insert photo"). Set through the `apiRef` prop once the editor is ready. */
export interface RichTextEditorApi {
  /** Opens the image file picker (only when `onUploadImage` is set). */
  pickImage: () => void;
  focus: () => void;
  /** Inserts HTML at the selection (for example a template or a signature). */
  insertHtml: (html: string) => void;
}

/** The open suggestion list: the matches, the highlighted one and where to draw it. */
interface SuggestionState {
  items: MentionOption[];
  index: number;
  /** Caret position relative to the editor's own box, so the list stays inside modals. */
  top: number;
  left: number;
  command: (item: { id: string; label: string }) => void;
}

function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

function ToolbarButton({
  icon: Icon,
  label,
  active,
  disabled,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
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

function Toolbar({ editor }: { editor: Editor }) {
  const setLink = useCallback(() => {
    const prev = editor.getAttributes('link').href as string | undefined;
    const url = window.prompt('Link URL', prev ?? 'https://');
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  }, [editor]);

  return (
    <div className="flex flex-wrap items-center gap-0.5 border-b border-border bg-muted/30 p-1.5">
      <ToolbarButton icon={Bold} label="Bold" active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()} />
      <ToolbarButton icon={Italic} label="Italic" active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()} />
      <ToolbarButton icon={Strikethrough} label="Strikethrough" active={editor.isActive('strike')} onClick={() => editor.chain().focus().toggleStrike().run()} />
      <span className="mx-1 h-5 w-px bg-border" aria-hidden />
      <ToolbarButton icon={Heading2} label="Heading" active={editor.isActive('heading', { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} />
      <ToolbarButton icon={Heading3} label="Subheading" active={editor.isActive('heading', { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} />
      <span className="mx-1 h-5 w-px bg-border" aria-hidden />
      <ToolbarButton icon={List} label="Bullet list" active={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()} />
      <ToolbarButton icon={ListOrdered} label="Numbered list" active={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()} />
      <span className="mx-1 h-5 w-px bg-border" aria-hidden />
      <ToolbarButton icon={Link2} label="Add link" active={editor.isActive('link')} onClick={setLink} />
      <ToolbarButton icon={Link2Off} label="Remove link" disabled={!editor.isActive('link')} onClick={() => editor.chain().focus().unsetLink().run()} />
      <span className="mx-1 h-5 w-px bg-border" aria-hidden />
      <ToolbarButton icon={Undo2} label="Undo" disabled={!editor.can().undo()} onClick={() => editor.chain().focus().undo().run()} />
      <ToolbarButton icon={Redo2} label="Redo" disabled={!editor.can().redo()} onClick={() => editor.chain().focus().redo().run()} />
    </div>
  );
}

/**
 * TinyMCE-equivalent rich text editor built on Tiptap. Controlled by `value` (HTML).
 * Emits sanitized HTML via `onChange`. Light-theme, tenant-branding-aware (semantic tokens).
 */
export function RichTextEditor({
  value,
  onChange,
  placeholder,
  disabled,
  className,
  id,
  ariaLabel,
  ariaLabelledBy,
  ariaDescribedBy,
  mentions,
  variant = 'default',
  toolbarPosition = 'top',
  showToolbar = true,
  onUploadImage,
  imageDataAttributes,
  onSubmitShortcut,
  minHeight,
  autoFocus,
  apiRef,
}: RichTextEditorProps) {
  const email = variant === 'email';
  // Tiptap builds its extensions and handlers once; callbacks are read through refs.
  const uploadRef = useRef(onUploadImage);
  uploadRef.current = onUploadImage;
  const submitRef = useRef(onSubmitShortcut);
  submitRef.current = onSubmitShortcut;
  const [imagesOn] = useState(() => onUploadImage !== undefined);
  const [imageAttrs] = useState(() => imageDataAttributes ?? []);
  const fileRef = useRef<HTMLInputElement>(null);
  // Tiptap builds its extensions once, so the suggestion callbacks read the latest list and the
  // open state through refs.
  const boxRef = useRef<HTMLDivElement>(null);
  const mentionsRef = useRef<MentionOption[]>(mentions ?? []);
  mentionsRef.current = mentions ?? [];
  const [suggest, setSuggest] = useState<SuggestionState | null>(null);
  const suggestRef = useRef<SuggestionState | null>(null);
  suggestRef.current = suggest;
  const [mentionsOn] = useState(() => mentions !== undefined);

  /** Uploads one image and inserts it at the selection. Upload errors are the host's to report. */
  async function insertImage(view: EditorView, file: File) {
    const upload = uploadRef.current;
    if (!upload) return;
    try {
      const img = await upload(file);
      const node = view.state.schema.nodes.image?.create({ src: img.src, alt: img.alt ?? file.name, ...(img.attrs ?? {}) });
      if (node) view.dispatch(view.state.tr.replaceSelectionWith(node));
    } catch {
      // The host's onUploadImage shows its own error (for example a toast).
    }
  }

  const editor = useEditor({
    immediatelyRender: false,
    editable: !disabled,
    autofocus: autoFocus ? 'end' : false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        // Use our own Link config below (safe protocols + branded styling).
        link: false,
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        // Only allow safe schemes — strips javascript:/data: etc.
        protocols: ['http', 'https', 'mailto'],
        HTMLAttributes: { rel: 'noopener noreferrer nofollow', class: 'text-primary underline' },
      }),
      ...(email
        ? [
            TextStyle,
            Color,
            FontSize,
            Highlight.configure({ multicolor: true }),
            TextAlign.configure({ types: ['heading', 'paragraph'] }),
            ...(placeholder ? [Placeholder.configure({ placeholder })] : []),
          ]
        : []),
      ...(imagesOn ? [createDataImage(imageAttrs).configure({ inline: true, allowBase64: false })] : []),
      ...(mentionsOn
        ? [
            Mention.configure({
              HTMLAttributes: { class: 'rounded bg-primary/10 px-1 font-medium text-primary' },
              renderText: ({ node }) => `@${node.attrs.label ?? node.attrs.id}`,
              suggestion: {
                char: '@',
                items: ({ query }) => filterMentions(mentionsRef.current, query),
                render: () => {
                  const show = (p: SuggestionProps<MentionOption>) => {
                    const caret = p.clientRect?.();
                    const box = boxRef.current?.getBoundingClientRect();
                    if (!caret || !box || p.items.length === 0) {
                      setSuggest(null);
                      return;
                    }
                    setSuggest((prev) => ({
                      items: p.items,
                      index: prev ? Math.min(prev.index, p.items.length - 1) : 0,
                      top: caret.bottom - box.top + 4,
                      left: Math.max(0, Math.min(caret.left - box.left, box.width - 240)),
                      command: p.command,
                    }));
                  };
                  return {
                    onStart: show,
                    onUpdate: show,
                    onKeyDown: ({ event }: SuggestionKeyDownProps) => {
                      const s = suggestRef.current;
                      if (!s) return false;
                      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                        const step = event.key === 'ArrowDown' ? 1 : -1;
                        setSuggest({ ...s, index: (s.index + step + s.items.length) % s.items.length });
                        return true;
                      }
                      if (event.key === 'Enter' || event.key === 'Tab') {
                        const item = s.items[s.index];
                        if (item) s.command({ id: item.id, label: item.label });
                        return true;
                      }
                      if (event.key === 'Escape') {
                        setSuggest(null);
                        return true;
                      }
                      return false;
                    },
                    onExit: () => setSuggest(null),
                  };
                },
              },
            }),
          ]
        : []),
    ],
    content: value || '',
    editorProps: {
      handleKeyDown: (_view, event) => {
        if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && submitRef.current) {
          event.preventDefault();
          submitRef.current();
          return true;
        }
        return false;
      },
      handlePaste: (view, event) => {
        const files = Array.from(event.clipboardData?.files ?? []).filter((f) => f.type.startsWith('image/'));
        if (!uploadRef.current || files.length === 0) return false;
        event.preventDefault();
        files.forEach((f) => void insertImage(view, f));
        return true;
      },
      handleDrop: (view, event) => {
        const files = Array.from((event as DragEvent).dataTransfer?.files ?? []).filter((f) => f.type.startsWith('image/'));
        if (!uploadRef.current || files.length === 0) return false;
        event.preventDefault();
        files.forEach((f) => void insertImage(view, f));
        return true;
      },
      attributes: {
        class: cx(
          'prose-editor w-full px-3 py-2 text-sm text-foreground focus:outline-none',
          !minHeight && 'min-h-[140px]',
          disabled && 'cursor-not-allowed opacity-60',
        ),
        ...(placeholder ? { 'data-placeholder': placeholder } : {}),
        ...(minHeight ? { style: `min-height: ${minHeight}` } : {}),
        // The editable area is a textbox for assistive technology; name it from the props.
        role: 'textbox',
        'aria-multiline': 'true',
        ...(ariaLabel ? { 'aria-label': ariaLabel } : {}),
        ...(ariaLabelledBy ? { 'aria-labelledby': ariaLabelledBy } : {}),
        ...(ariaDescribedBy ? { 'aria-describedby': ariaDescribedBy } : {}),
        ...(disabled ? { 'aria-disabled': 'true' } : {}),
      },
    },
    onUpdate: ({ editor: ed }) => {
      const html = ed.getHTML();
      // tiptap emits "<p></p>" for an empty doc — normalize to "".
      onChange(html === '<p></p>' ? '' : html);
    },
  });

  // Keep external value changes in sync (e.g. opening an edit dialog).
  useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    const next = value || '';
    if (next !== current && !(next === '' && current === '<p></p>')) {
      editor.commands.setContent(next, { emitUpdate: false });
    }
  }, [value, editor]);

  useEffect(() => {
    editor?.setEditable(!disabled);
  }, [disabled, editor]);

  useEffect(() => {
    if (!apiRef || !editor) return;
    apiRef.current = {
      pickImage: () => fileRef.current?.click(),
      focus: () => editor.commands.focus(),
      insertHtml: (html: string) => editor.chain().focus().insertContent(html).run(),
    };
    return () => {
      apiRef.current = null;
    };
  }, [apiRef, editor]);

  if (!editor) {
    return (
      <div className={cx('rounded-lg border border-input bg-background', className)}>
        <div className="h-[180px] animate-pulse rounded-lg bg-muted/40" />
      </div>
    );
  }

  return (
    <div
      id={id}
      ref={boxRef}
      className={cx(
        // overflow stays visible while the mention list is open so the list is not clipped.
        'relative rounded-lg border border-input bg-background shadow-sm focus-within:ring-1 focus-within:ring-ring',
        // Mention list and the email toolbar's menus must not be clipped.
        suggest || email ? 'overflow-visible' : 'overflow-hidden',
        className,
      )}
    >
      {showToolbar && toolbarPosition === 'top' && (email ? <EmailToolbar editor={editor} position="top" onPickImage={imagesOn ? () => fileRef.current?.click() : undefined} /> : <Toolbar editor={editor} />)}
      <EditorContent editor={editor} />
      {showToolbar &&
        toolbarPosition === 'bottom' &&
        (email ? <EmailToolbar editor={editor} position="bottom" onPickImage={imagesOn ? () => fileRef.current?.click() : undefined} /> : <Toolbar editor={editor} />)}
      {imagesOn && (
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = '';
            files.forEach((f) => void insertImage(editor.view, f));
          }}
        />
      )}
      {suggest && (
        <ul
          role="listbox"
          aria-label="People to mention"
          className="absolute z-50 max-h-64 w-60 overflow-y-auto rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md"
          style={{ top: suggest.top, left: suggest.left }}
        >
          {suggest.items.map((item, i) => (
            <li key={item.id} role="option" aria-selected={i === suggest.index}>
              <button
                type="button"
                // Keep the editor focused so the mention lands at the caret.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => suggest.command({ id: item.id, label: item.label })}
                className={cx(
                  'flex w-full flex-col items-start rounded px-2 py-1.5 text-left text-sm hover:bg-accent hover:text-accent-foreground',
                  i === suggest.index && 'bg-accent text-accent-foreground',
                )}
              >
                <span className="truncate font-medium">{item.label}</span>
                {item.description && <span className="truncate text-xs text-muted-foreground">{item.description}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Field-friendly alias mirroring the Input/Textarea naming used elsewhere. */
export const RichText = RichTextEditor;
