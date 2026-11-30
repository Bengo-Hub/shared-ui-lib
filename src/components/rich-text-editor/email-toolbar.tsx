'use client';

import type { Editor } from '@tiptap/react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Baseline,
  Bold,
  Highlighter,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Type,
  Underline,
  Undo2,
  type LucideIcon,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

/** Text sizes in Gmail's order. "Normal" clears the size. */
export const EMAIL_FONT_SIZES: { label: string; value: string | null }[] = [
  { label: 'Small', value: '12px' },
  { label: 'Normal', value: null },
  { label: 'Large', value: '18px' },
  { label: 'Huge', value: '28px' },
];

/** Text and highlight colours: readable on white, close to what mail clients offer. */
export const EMAIL_COLORS = [
  '#000000', '#434343', '#666666', '#999999', '#c00000', '#e69138', '#bf9000', '#38761d',
  '#134f5c', '#0b5394', '#351c75', '#741b47', '#ff0000', '#ff9900', '#ffff00', '#00ff00',
];

function Btn({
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
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      // Keep the selection in the editor while clicking the toolbar.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cx(
        'inline-flex size-8 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40',
        active && 'bg-accent text-foreground',
      )}
    >
      <Icon className="size-4" aria-hidden />
    </button>
  );
}

/** A toolbar button that opens a small panel above or below it. */
function Menu({
  icon,
  label,
  up,
  children,
}: {
  icon: LucideIcon;
  label: string;
  up: boolean;
  children: (close: () => void) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <Btn icon={icon} label={label} active={open} onClick={() => setOpen((v) => !v)} />
      {open && (
        <div
          role="menu"
          className={cx(
            'absolute left-0 z-50 min-w-36 rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md',
            up ? 'bottom-full mb-1' : 'top-full mt-1',
          )}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}

function Swatches({ onPick, clearLabel, onClear }: { onPick: (c: string) => void; clearLabel: string; onClear: () => void }) {
  return (
    <div className="w-44 p-1">
      <div className="grid grid-cols-8 gap-1">
        {EMAIL_COLORS.map((c) => (
          <button
            key={c}
            type="button"
            title={c}
            aria-label={c}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onPick(c)}
            className="size-4 rounded-sm border border-border"
            style={{ background: c }}
          />
        ))}
      </div>
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={onClear}
        className="mt-2 w-full rounded px-2 py-1 text-left text-xs hover:bg-accent"
      >
        {clearLabel}
      </button>
    </div>
  );
}

const sep = <span className="mx-0.5 h-5 w-px bg-border" aria-hidden />;

export interface EmailToolbarProps {
  editor: Editor;
  /** Menus open upward when the toolbar sits under the text, as in Gmail. */
  position: 'top' | 'bottom';
  onPickImage?: () => void;
}

/** Gmail-style formatting bar: undo/redo, size, bold/italic/underline,
 * colour and highlight, alignment, lists, quote, strike, link, image and
 * remove formatting. */
export function EmailToolbar({ editor, position, onPickImage }: EmailToolbarProps) {
  const up = position === 'bottom';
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

  const chain = () => editor.chain().focus();
  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className={cx('flex flex-wrap items-center gap-0.5 bg-muted/30 p-1', up ? 'border-t border-border' : 'border-b border-border')}
    >
      <Btn icon={Undo2} label="Undo (Ctrl+Z)" disabled={!editor.can().undo()} onClick={() => chain().undo().run()} />
      <Btn icon={Redo2} label="Redo (Ctrl+Y)" disabled={!editor.can().redo()} onClick={() => chain().redo().run()} />
      {sep}
      <Menu icon={Type} label="Text size" up={up}>
        {(close) =>
          EMAIL_FONT_SIZES.map((s) => (
            <button
              key={s.label}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                if (s.value) chain().setFontSize(s.value).run();
                else chain().unsetFontSize().run();
                close();
              }}
              className="block w-full rounded px-2 py-1 text-left hover:bg-accent"
              style={{ fontSize: s.value ?? undefined }}
            >
              {s.label}
            </button>
          ))
        }
      </Menu>
      {sep}
      <Btn icon={Bold} label="Bold (Ctrl+B)" active={editor.isActive('bold')} onClick={() => chain().toggleBold().run()} />
      <Btn icon={Italic} label="Italic (Ctrl+I)" active={editor.isActive('italic')} onClick={() => chain().toggleItalic().run()} />
      <Btn icon={Underline} label="Underline (Ctrl+U)" active={editor.isActive('underline')} onClick={() => chain().toggleUnderline().run()} />
      <Menu icon={Baseline} label="Text colour" up={up}>
        {(close) => (
          <Swatches
            clearLabel="Default colour"
            onPick={(c) => {
              chain().setColor(c).run();
              close();
            }}
            onClear={() => {
              chain().unsetColor().run();
              close();
            }}
          />
        )}
      </Menu>
      <Menu icon={Highlighter} label="Highlight" up={up}>
        {(close) => (
          <Swatches
            clearLabel="No highlight"
            onPick={(c) => {
              chain().setHighlight({ color: c }).run();
              close();
            }}
            onClear={() => {
              chain().unsetHighlight().run();
              close();
            }}
          />
        )}
      </Menu>
      {sep}
      <Btn icon={AlignLeft} label="Align left" active={editor.isActive({ textAlign: 'left' })} onClick={() => chain().setTextAlign('left').run()} />
      <Btn icon={AlignCenter} label="Align centre" active={editor.isActive({ textAlign: 'center' })} onClick={() => chain().setTextAlign('center').run()} />
      <Btn icon={AlignRight} label="Align right" active={editor.isActive({ textAlign: 'right' })} onClick={() => chain().setTextAlign('right').run()} />
      {sep}
      <Btn icon={ListOrdered} label="Numbered list" active={editor.isActive('orderedList')} onClick={() => chain().toggleOrderedList().run()} />
      <Btn icon={List} label="Bulleted list" active={editor.isActive('bulletList')} onClick={() => chain().toggleBulletList().run()} />
      <Btn icon={Quote} label="Quote" active={editor.isActive('blockquote')} onClick={() => chain().toggleBlockquote().run()} />
      <Btn icon={Strikethrough} label="Strikethrough" active={editor.isActive('strike')} onClick={() => chain().toggleStrike().run()} />
      {sep}
      <Btn icon={Link2} label="Insert link (Ctrl+K)" active={editor.isActive('link')} onClick={setLink} />
      {onPickImage && <Btn icon={ImagePlus} label="Insert image" onClick={onPickImage} />}
      <Btn icon={RemoveFormatting} label="Remove formatting" onClick={() => chain().unsetAllMarks().clearNodes().run()} />
    </div>
  );
}
